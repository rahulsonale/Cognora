import multer from "multer";
import { Readable } from "stream";
import cloudinary from "../config/cloudinary.mjs";

import {
  createNewCourse,
  editCourse,
  fetchCourseById,
  fetchCourses,
  removeCourse,
} from "../services/course-service.mjs";

// ==========================================
// 1. MULTER CONFIGURATION
// ==========================================

// Store uploaded files temporarily in memory.
// We no longer save images inside the Render filesystem.
const storage = multer.memoryStorage();

// Allow only PNG, JPEG and WEBP images.
function fileFilter(req, file, cb) {
  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname));
  }
}

// Configure Multer.
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});



export function handleUpload(req, res, next) {
  upload.single("thumbnail")(req, res, (error) => {
    console.log("========== MULTER DEBUG ==========");
    console.log("Multer Error:", error);
    console.log("req.file:", req.file);
    console.log("req.body:", req.body);
    console.log("==================================");

    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const errorMessages = {
        LIMIT_FILE_SIZE: "File cannot be greater than 5MB",
        LIMIT_UNEXPECTED_FILE:
          "Invalid file type. Only PNG, JPEG, and WEBP images are allowed",
      };

      return res.status(400).json({
        error: errorMessages[error.code] || error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      error: error.message || "File upload failed",
    });
  });
}

// ==========================================
// 3. UPLOAD THUMBNAIL TO CLOUDINARY
// ==========================================

export async function thumbnailImage(req, res) {
  try {
    console.log("thumbnailImage req.file =", req.file);

    if (!req.file) {
      return res.status(400).json({
        message: "No file received by backend",
      });
    }

    // Upload image buffer directly to Cloudinary.
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "lms/course-thumbnails",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    console.log("Cloudinary upload successful!");
    console.log("Image URL:", uploadResult.secure_url);

    return res.status(201).json({
      message: "Thumbnail uploaded successfully",
      thumbnailUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    });
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);

    return res.status(500).json({
      message: "Unable to upload thumbnail to Cloudinary",
      error: error.message,
    });
  }
}

// ==========================================
// 4. GET ALL COURSES
// ==========================================

export async function getCourses(req, res) {
  try {
    const courses = await fetchCourses();

    return res.status(200).json(courses);
  } catch (ex) {
    return res.status(500).json({
      message: "Unable to fetch courses",
      error: ex.message,
    });
  }
}

// ==========================================
// 5. GET COURSE BY ID
// ==========================================

export async function getCourseById(req, res) {
  try {
    const course = await fetchCourseById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    return res.status(200).json(course);
  } catch (ex) {
    return res.status(500).json({
      message: "Unable to fetch course",
      error: ex.message,
    });
  }
}

// ==========================================
// 6. CREATE COURSE
// ==========================================

export async function createCourse(req, res) {
  try {
    const { course, error, status } = await createNewCourse(req.user, req.body);

    if (error) {
      return res.status(status || 400).json({
        message: error,
      });
    }

    return res.status(201).json(course);
  } catch (ex) {
    return res.status(400).json({
      message: "Unable to create course",
      error: ex.message,
    });
  }
}

// ==========================================
// 7. UPDATE COURSE
// ==========================================

export async function updateCourse(req, res) {
  try {
    const { course, error, status } = await editCourse(
      req.user,
      req.params.id,
      req.body,
    );

    if (error) {
      return res.status(status || 400).json({
        message: error,
      });
    }

    return res.status(200).json(course);
  } catch (ex) {
    return res.status(400).json({
      message: "Unable to update course",
      error: ex.message,
    });
  }
}

// ==========================================
// 8. DELETE COURSE
// ==========================================

export async function deleteCourse(req, res) {
  try {
    const { message, error, status } = await removeCourse(
      req.user,
      req.params.id,
    );

    if (error) {
      return res.status(status || 400).json({
        message: error,
      });
    }

    return res.status(200).json({
      message,
    });
  } catch (ex) {
    return res.status(500).json({
      message: "Unable to delete course",
      error: ex.message,
    });
  }
}
