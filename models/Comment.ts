import mongoose, { Schema, models, model } from 'mongoose';

const CommentSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    lessonId: { type: Schema.Types.ObjectId, required: true },
    // Set on a reply: the comment it answers.
    parent: { type: Schema.Types.ObjectId, default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    coach: { type: Boolean, default: false },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

CommentSchema.index({ lessonId: 1, parent: 1, _id: -1 });
CommentSchema.index({ parent: 1, _id: 1 });
CommentSchema.index({ userId: 1, createdAt: -1 });

export default models.Comment || model('Comment', CommentSchema);
