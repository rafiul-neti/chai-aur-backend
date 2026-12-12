import ApiResponse from "../utils/ApiResponse";
import catchAsync from "../utils/catchAsync";

const healthcheck = catchAsync(async (_, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Health check successful", { status: "OK" }),
    );
});

export { healthcheck };
