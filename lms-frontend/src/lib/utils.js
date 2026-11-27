import { backendURL } from "@/api/api";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getInstructorName(instructor) {
  if (!instructor) {
    return "Instructor";
  }

  const fullName = [instructor.firstName, instructor.lastName]
    .filter(Boolean)
    .join(" ");
  return fullName || instructor.email || "Instructor";
}

export function createImageUrl(imageURL) {
  if (!imageURL) {
    return "https://avatar.vercel.sh/shadcn1";
  }

  // Cloudinary URLs should be returned directly
  if (imageURL.startsWith("https://res.cloudinary.com/")) {
    return imageURL;
  }

  // Handle older local upload paths
  if (imageURL.includes("uploads")) {
    return `${backendURL}/${imageURL.replace(/\\/g, "/")}`;
  }

  return "https://avatar.vercel.sh/shadcn1";
}
