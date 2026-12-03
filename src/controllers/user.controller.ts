import catchAsync from "../utils/catchAsync.ts";

const registerUserController = catchAsync(async (req, res) => {
  res.status(200).json({ message: "OK" });
});

export {
  registerUserController,
};
