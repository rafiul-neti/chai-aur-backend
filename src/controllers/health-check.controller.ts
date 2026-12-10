import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const healthcheck = catchAsync(async (_, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Health check successful", { status: "OK" }),
    );
});

export { healthcheck };
