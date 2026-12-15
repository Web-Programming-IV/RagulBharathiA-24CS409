
const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");

const Classroom = require("../models/Classroom");
const ClassroomMembership = require("../models/ClassroomMembership");
const ClassroomAssignment = require("../models/ClassroomAssignment");
const ClassroomSubmission = require("../models/ClassroomSubmission");

const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");
const {
    validateFileMetadata,
    validateFileSignature,
    getMaxFileSizeBytes
} = require("../middleware/classroomAssignmentUploads");

const {
    uploadSubmissionFile
} = require("../middleware/classroomSubmissionUploads");

const {
    ClassroomSubmissionError,
    createClassroomSubmissionService
} = require("../services/classroomSubmissionService");

const {
    StorageConfigurationError,
    createSupabaseStorage
} = require("../services/supabaseStorage");

const router = express.Router({ mergeParams: true });

const service = createClassroomSubmissionService({
    Classroom,
    ClassroomMembership,
    ClassroomAssignment,
    ClassroomSubmission
});

const storage = createSupabaseStorage();

const sendError = (res, error) => {
    if (
        error instanceof ClassroomSubmissionError ||
        error instanceof StorageConfigurationError ||
        Number.isInteger(error.status)
    ) {
        return res.status(error.status).json({
            success: false,
            message: error.message
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Submission details are invalid."
        });
    }

    return res.status(500).json({
        success: false,
        message: "Unable to process the submission."
    });
};

const validateIds = (req, res, next) => {
    if (
        !mongoose.isValidObjectId(req.params.id) ||
        !mongoose.isValidObjectId(req.params.assignmentId)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid classroom or assignment ID."
        });
    }

    return next();
};

const cleanupStorage = async (keys) => {
    if (!keys.length || !storage.isConfigured()) return;

    try {
        await storage.remove(keys);
    } catch (_error) {
        // Storage cleanup can be retried operationally.
    }
};

router.use(authenticate);

// Student submits or resubmits an assignment.
router.post(
    "/",
    authorizeRoles("Student"),
    validateIds,
    (req, res, next) => {
        if (!storage.isConfigured()) {
            return res.status(503).json({
                success: false,
                message: "Private file storage is not configured."
            });
        }

        return next();
    },
    uploadSubmissionFile,
    async (req, res) => {
        const file = req.file;
        let uploadedKey;

        try {
            const validation = validateFileMetadata(
                {
                    originalname: file.assignmentOriginalFilename || file.originalname,
                    mimetype: file.mimetype,
                    size: file.size
                },
                getMaxFileSizeBytes()
            );

            if (
                validation.error ||
                !validateFileSignature(file, validation.extension)
            ) {
                return res.status(400).json({
                    success: false,
                    message: validation.error ||
                        "File contents do not match the declared file type."
                });
            }

            const classroomId = req.params.id;
            const assignmentId = req.params.assignmentId;

            uploadedKey =
                `student-submissions/${classroomId}/${assignmentId}/${req.auth.userId}/${crypto.randomUUID()}${validation.extension}`;

            await storage.upload(
                uploadedKey,
                file.buffer,
                validation.mimeType
            );

            const submission = await service.submit({
                classroomId,
                assignmentId,
                studentId: req.auth.userId,
                versionData: {
                    originalFilename: validation.originalFilename,
                    storageKey: uploadedKey,
                    mimeType: validation.mimeType,
                    fileSize: file.size
                }
            });

            return res.status(201).json({
                success: true,
                message: "Assignment submitted successfully.",
                data: submission
            });
        } catch (error) {
            if (uploadedKey) {
                await cleanupStorage([uploadedKey]);
            }

            return sendError(res, error);
        }
    }
);

// Student views their own submission history.
router.get(
    "/me",
    authorizeRoles("Student"),
    validateIds,
    async (req, res) => {
        try {
            const submission = await service.getMySubmission({
                classroomId: req.params.id,
                assignmentId: req.params.assignmentId,
                studentId: req.auth.userId
            });

            return res.json({
                success: true,
                data: submission
            });
        } catch (error) {
            return sendError(res, error);
        }
    }
);

// Teacher views submissions from students in their classroom.
router.get(
    "/",
    authorizeRoles("Teacher"),
    validateIds,
    async (req, res) => {
        try {
            const submissions = await service.listForTeacher({
                classroomId: req.params.id,
                assignmentId: req.params.assignmentId,
                teacherId: req.auth.userId
            });

            return res.json({
                success: true,
                count: submissions.length,
                data: submissions
            });
        } catch (error) {
            return sendError(res, error);
        }
    }
);

module.exports = router;
