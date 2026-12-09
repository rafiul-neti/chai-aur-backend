type TPagination = {
  total: number;
  currentPage: number;
  limit: number
  totalPages: number;
};

class ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
  pagination?: TPagination;

  constructor(
    statusCode: number,
    success: boolean,
    message: string,
    data: T,
    pagination?: TPagination,
  ) {
    this.success = success;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;

    if (pagination) {
      this.pagination = pagination;
    }
  }
}

export default ApiResponse;
