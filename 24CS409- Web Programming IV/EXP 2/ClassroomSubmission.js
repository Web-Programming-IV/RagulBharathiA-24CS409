
const mongoose = require("mongoose");

const submissionVersionSchema = new mongoose.Schema(
    {
        version: {
            type: Number,
            required: true,
            min: 1
        },
        originalFilename: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255
        },
        storageKey: {
            type: String,
            required: true,
            trim: true,
            select: false
        },
        mimeType: {
            type: String,
            required: true,
            enum: [
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "application/vnd.ms-powerpoint",
                "application/vnd.openxmlformats-officedocument.presentationml.presentation"
            ]
        },
        fileSize: {
            type: Number,
            required: true,
            min: 1
        },
        submittedAt: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    { _id: true }
);

const classroomSubmissionSchema = new mongoose.Schema(
    {
        classroomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Classroom",
            required: true
        },
        assignmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ClassroomAssignment",
            required: true
        },
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        versions: {
            type: [submissionVersionSchema],
            default: []
        },
        latestVersion: {
            type: Number,
            default: 0,
            min: 0,
            required: true
        }
    },
    { timestamps: true }
);

classroomSubmissionSchema.index(
    { classroomId: 1, assignmentId: 1, studentId: 1 },
    { unique: true, name: "one_submission_record_per_student_assignment" }
);

classroomSubmissionSchema.index({
    assignmentId: 1,
    classroomId: 1,
    updatedAt: -1
});

classroomSubmissionSchema.set("toJSON", {
    transform(_document, result) {
        delete result.__v;

        if (Array.isArray(result.versions)) {
            for (const version of result.versions) {
                delete version.storageKey;
            }
        }

        return result;
    }
});

module.exports = mongoose.model(
    "ClassroomSubmission",
    classroomSubmissionSchema
);
