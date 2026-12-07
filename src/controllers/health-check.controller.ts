import catchAsync from "../utils/catchAsync.ts";

const healthcheck = catchAsync(async (req, res) => {
  //TODO: build a healthcheck response that simply returns the OK status as json with a message
});

export { healthcheck };
