
const mongoose = require("mongoose");

class ClassroomSubmissionError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const createClassroomSubmissionService = ({
    Classroom,
    ClassroomMembership,
    ClassroomAssignment,
    ClassroomSubmission
}) => {
    const requireStudentAccess = async ({
        classroomId,
        assignmentId,
        studentId
    }) => {
        if (
            !mongoose.isValidObjectId(classroomId) ||
            !mongoose.isValidObjectId(assignmentId) ||
            !mongoose.isValidObjectId(studentId)
        ) {
            throw new ClassroomSubmissionError(400, "Invalid ID.");
        }

        const membership = await ClassroomMembership.findOne({
            classroomId,
            studentId,
            status: "Active"
        });

        if (!membership) {
            throw new ClassroomSubmissionError(404, "Classroom not found.");
        }

        const assignment = await ClassroomAssignment.findOne({
            _id: assignmentId,
            classroomId,
            status: "Published"
        });

        if (!assignment) {
            throw new ClassroomSubmissionError(404, "Assignment not found.");
        }

        return assignment;
    };

  
    const appendVersion = async ({
        classroomId,
        assignmentId,
        studentId,
        versionData
    }) => {
        const classroomObjectId = new mongoose.Types.ObjectId(classroomId);
        const assignmentObjectId = new mongoose.Types.ObjectId(assignmentId);
        const studentObjectId = new mongoose.Types.ObjectId(studentId);

        const filter = {
            classroomId: classroomObjectId,
            assignmentId: assignmentObjectId,
            studentId: studentObjectId
        };

        const pipeline = [
            {
                $set: {
                    classroomId: {
                        $ifNull: ["$classroomId", { $literal: classroomObjectId }]
                    },
                    assignmentId: {
                        $ifNull: ["$assignmentId", { $literal: assignmentObjectId }]
                    },
                    studentId: {
                        $ifNull: ["$studentId", { $literal: studentObjectId }]
                    },
                    latestVersion: {
                        $add: [{ $ifNull: ["$latestVersion", 0] }, 1]
                    },
                    versions: {
                        $concatArrays: [
                            { $ifNull: ["$versions", []] },
                            [
                                {
                                    $mergeObjects: [
                                        { $literal: versionData },
                                        {
                                            version: {
                                                $add: [
                                                    { $ifNull: ["$latestVersion", 0] },
                                                    1
                                                ]
                                            }
                                        }
                                    ]
                                }
                            ]
                        ]
                    }
                }
            }
        ];

        return ClassroomSubmission.findOneAndUpdate(
            filter,
            pipeline,
            {
                new: true,
                upsert: true
            }
        );
    };

      

    return {
        async submit({
            classroomId,
            assignmentId,
            studentId,
            versionData,
            now = new Date()
        }) {
            const assignment = await requireStudentAccess({
                classroomId,
                assignmentId,
                studentId
            });

            if (new Date(assignment.dueDate).getTime() <= now.getTime()) {
                throw new ClassroomSubmissionError(
                    403,
                    "The submission deadline has passed."
                );
            }

            const nextVersion = {
                ...versionData,
                submittedAt: now
            };

            try {
                return await appendVersion({
                    classroomId,
                    assignmentId,
                    studentId,
                    versionData: nextVersion
                });
            } catch (error) {
                // Two first-time submissions can race to create the
                // unique record. Retry as an update if another request won.
                if (error.code !== 11000) throw error;

                try {
                    const filter = {
                        classroomId: new mongoose.Types.ObjectId(classroomId),
                        assignmentId: new mongoose.Types.ObjectId(assignmentId),
                        studentId: new mongoose.Types.ObjectId(studentId)
                    };

                    const pipeline = [
                        {
                            $set: {
                                latestVersion: {
                                    $add: [
                                        { $ifNull: ["$latestVersion", 0] },
                                        1
                                    ]
                                },
                                versions: {
                                    $concatArrays: [
                                        { $ifNull: ["$versions", []] },
                                        [
                                            {
                                                $mergeObjects: [
                                                    { $literal: nextVersion },
                                                    {
                                                        version: {
                                                            $add: [
                                                                { $ifNull: ["$latestVersion", 0] },
                                                                1
                                                            ]
                                                        }
                                                    }
                                                ]
                                            }
                                        ]
                                    ]
                                }
                            }
                        }
                    ];

                    const result = await ClassroomSubmission.findOneAndUpdate(
                        filter,
                        pipeline,
                        { new: true, upsert: false }
                    );

                    if (!result) {
                        throw new ClassroomSubmissionError(
                            409,
                            "Submission conflicted. Please try again."
                        );
                    }

                    return result;
                } catch (retryError) {
                    if (retryError instanceof ClassroomSubmissionError) {
                        throw retryError;
                    }
                    throw retryError;
                }
            }
        },

        async getMySubmission({
            classroomId,
            assignmentId,
            studentId
        }) {
            await requireStudentAccess({
                classroomId,
                assignmentId,
                studentId
            });

            return ClassroomSubmission.findOne({
                classroomId,
                assignmentId,
                studentId
            });
        },

        async listForTeacher({
            classroomId,
            assignmentId,
            teacherId
        }) {
            if (
                !mongoose.isValidObjectId(classroomId) ||
                !mongoose.isValidObjectId(assignmentId) ||
                !mongoose.isValidObjectId(teacherId)
            ) {
                throw new ClassroomSubmissionError(400, "Invalid ID.");
            }

            const classroom = await Classroom.findOne({
                _id: classroomId,
                teacherId
            }).select("_id");

            if (!classroom) {
                throw new ClassroomSubmissionError(404, "Classroom not found.");
            }

            const assignment = await ClassroomAssignment.findOne({
                _id: assignmentId,
                classroomId
            }).select("_id");

            if (!assignment) {
                throw new ClassroomSubmissionError(404, "Assignment not found.");
            }

            return ClassroomSubmission.find({
                classroomId,
                assignmentId
            }).sort({ updatedAt: -1 });
        }
    };
};

module.exports = {
    ClassroomSubmissionError,
    createClassroomSubmissionService
};
