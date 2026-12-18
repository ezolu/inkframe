import { expect, test } from "vite-plus/test";
import { actionLabel, fileWords, statusOf, urgencyOf } from "./file-upload.ts";

test("each state has its words, and a rejection or failure may say its own", () => {
  expect(statusOf("uploading", fileWords)).toBe("Uploading");
  expect(statusOf("complete", fileWords)).toBe("Uploaded");
  expect(statusOf("rejected", fileWords)).toBe("This file is not allowed");
  expect(statusOf("failed", fileWords)).toBe("The upload failed");
  expect(statusOf("failed", fileWords, "The connection was lost")).toBe("The connection was lost");
  expect(statusOf("rejected", fileWords, "Too big")).toBe("Too big");
});

test("a file that went wrong breaks in; one that goes well waits its turn", () => {
  expect(urgencyOf("rejected")).toBe("assertive");
  expect(urgencyOf("failed")).toBe("assertive");
  expect(urgencyOf("uploading")).toBe("polite");
  expect(urgencyOf("complete")).toBe("polite");
});

test("Remove and Retry are named after their file, by the button's words and the file's name", () => {
  expect(actionLabel("file-3", "remove")).toEqual({
    id: "file-3-remove",
    "aria-labelledby": "file-3-remove file-3",
  });
});
