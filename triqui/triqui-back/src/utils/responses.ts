export const successResponse = (data: any) => {
  return {
    success: true,
    data
  };
};

export const errorResponse = (code: string, message: string) => {
  return {
    success: false,
    error: {
      code,
      message
    }
  };
};

export const apiResponse = (success: boolean, data?: any, error?: { code: string; message: string }) => {
  if (success) {
    return {
      success: true,
      data
    };
  } else {
    return {
      success: false,
      error
    };
  }
};