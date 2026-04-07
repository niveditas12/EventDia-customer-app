import axios from "axios";
import { getToken } from "./storageService.js";

const api = axios.create({
    baseURL: "https://portal.eventdia.in",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
    }
    return Promise.reject(error);
  }
);


export const LOGINSIGN_UP = "/api-app/auth/login-signup";
export const VERIFY_OTP = "/api-app/auth/verify-otp";
export const RESEND_OTP = "/api-app/auth/resend-otp";
export const CATEGORIES = "/api/categories";
export const MARKETPLACE_LISTINGS = "/api/market-place/listings";
export const VENDOR_BY_SLUG = "/api/marketplace/vendor/"; 
export const CREATE_INQUIRY = "/api/inquiry/create";
export const PROFILE = "/api/auth/profile";
export const SAVED_VENDOR_LIST = "/api/user/savedvendorList";
export const NOTIFICATIONS_LIST = "/api/notifications";
export const MARK_NOTIFICATION_READ = "/api/notifications/read";
export const INQUIRY_LIST = "/api/user/inquiryList";
export const USER_BOOKINGS = "/api/user/booking"; 
export const PROFILE_SETUP = "/api/profile/setup";
export const BOOKING_DETAILS = "/api/user/booking-details";
export const USER_REVIEWS = "/api-app/user/reviews/my";
export const UPDATE_USER_REVIEW = "/api-app/user/reviews";
export const LIST_TODOS = "/api/user/listTodos";
export const BUDGET_LIST = "/api/user/budget/list";
export const SUBMIT_EVENT = "/api/submit-event";
export const LIST_USER_BUDGETS = "/api/user/budget/list";
export const CREATE_USER_BUDGET = "/api/user/budget/create";
export const UPDATE_USER_BUDGET = "/api/user/budget/update";
export const DELETE_USER_BUDGET = "/api/user/budget/delete";
export const TOGGLE_FAVOURITE = "/api/favourite/toggle_favourite";
export const GET_LOCATIONS = "/api/locations";
export const UPDATE_TODO = "/api/user/updateTodo";
export const GET_SETTINGS = "/api/settings";
export const CUSTOMER_SIGNUP = "/api/customer/signup";
export const CREATE_TODO = "/api/user/createTodo";
export const DELETE_ACCOUNT_REQUEST = "/api-app/delete-account/request";
export const VERIFY_DELETE_ACCOUNT_OTP = "/api-app/delete-account/verify";
export const RESEND_DELETE_ACCOUNT_OTP = '/api-app/delete-account/resend-otp';
export const UPLOAD_USER_EXCEL = "/api/user/upload-excel";
export const DELETE_USER_EXCEL = "/api/user/delete-excel";
export const LIST_USER_EXCEL = "/api/user/list-excel";

export const loginSignUp = async (userData) => {
    try {
        const response = await api.post(LOGINSIGN_UP, userData);
        return response.data;
    } catch (error) {
        throw error;
    }
};


export const verifyOtp = async (otpData) => {
    try {
        const response = await api.post(VERIFY_OTP, otpData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const resendOtp = async (phoneData) => {
    try {
        const response = await api.post(RESEND_OTP, phoneData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getCategories = async (params = {}) => {
  try {
    const response = await api.get(CATEGORIES, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMarketplaceListings = async (params = {}) => {
  try {
    const response = await api.get(MARKETPLACE_LISTINGS, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getVendorBySlug = async (slug) => {
  try {
    if (!slug) {
      throw new Error('Slug is required');
    }
    const response = await api.get(`${VENDOR_BY_SLUG}${slug}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching vendor: ${slug}`, error);
    throw error;
  }
};

export const createInquiry = async (inquiryData) => {
  try {
    if (!inquiryData) {
      throw new Error('Inquiry data is required');
    }   
    const response = await api.post(CREATE_INQUIRY, inquiryData);
    return response.data;
    
  } catch (error) {
    console.error(`Error creating inquiry:`, {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    return {
      status: false,
      success: false,
      message: error.response?.data?.message || error.message || 'Failed to create inquiry',
      error: error.response?.data || error.message
    };
  }
};

export const getProfile = async () => {
  try {
    const response = await api.get(PROFILE);
    return response.data;
  } catch (error) {
    console.error("Error fetching profile:", error);
    throw error;
  }
};

export const getSavedVendorList = async () => {
  try {
    const response = await api.get(SAVED_VENDOR_LIST);
    return response.data;
  } catch (error) {
    console.error("Error fetching saved vendor list:", error);
    throw error;
  }
};

export const getNotificationsList = async (params = {}) => {
  try {
    const response = await api.get(NOTIFICATIONS_LIST, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications list:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch notifications',
      errors: error.response?.data?.errors || null,
      data: []
    };
  }
};


export const markNotificationAsRead = async (notificationId) => {
  try {
    if (notificationId === "all_read") {
      const response = await api.patch(MARK_NOTIFICATION_READ, { 
        type: "all_read" 
      });
      return response.data;
    } 
    else {
      const response = await api.patch(MARK_NOTIFICATION_READ, { 
        notification_id: notificationId 
      });
      return response.data;
    }
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to mark notification as read',
      errors: error.response?.data?.errors || null,
    };
  }
};

export const getInquiryList = async () => {
  try {
    const response = await api.get(INQUIRY_LIST);
    return response.data;
  } catch (error) {
    console.error("Error fetching inquiry list:", error);
    throw error;
  }
};

export const getUserBookings = async () => {
  try {
    const response = await api.get(USER_BOOKINGS);
    return response.data;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    throw error;
  }
};

export const updateProfileSetup = async (profileData) => {
  try {
    const response = await api.post(PROFILE_SETUP, profileData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error updating profile setup:", error);
    throw error;
  }
};


export const getBookingDetails = async (bookingId) => {
  try {
    const response = await api.get(`${BOOKING_DETAILS}/${bookingId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching booking details for ID ${bookingId}:`, error);
    throw error;
  }
};

export const getUserReviews = async (params = {}) => {
  try {
    const response = await api.get(USER_REVIEWS, { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch reviews',
      errors: error.response?.data?.errors || null,
      data: []
    };
  }
};

export const updateUserReview = async (reviewId, reviewData) => {
  try {
    const response = await api.put(`${UPDATE_USER_REVIEW}/${reviewId}`, reviewData);
    return response.data;
  } catch (error) {
    console.error("Error updating review:", error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update review',
      errors: error.response?.data?.errors || null,
    };
  }
};

export const getUserTodos = async (params = {}) => {
  try {
    const response = await api.get(LIST_TODOS, { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching todos:", error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch todos',
      errors: error.response?.data?.errors || null,
      data: []
    };
  }
};

export const getUserBudgets = async (params = {}) => {
  try {
    const response = await api.get(BUDGET_LIST, { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching budgets:", error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch budgets',
      errors: error.response?.data?.errors || null,
      data: []
    };
  }
};

export const submitEventPlanning = async (eventData) => {
    try {
        const response = await api.post(SUBMIT_EVENT, eventData);
        return response.data;
    } catch (error) {
        console.error("Error submitting event planning:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const listUserBudgets = async (params = {}) => {
    try {
        const response = await api.get(LIST_USER_BUDGETS, { params });
        return response.data;
    } catch (error) {
        console.error("List budgets error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const createUserBudget = async (budgetData) => {
    try {
        const response = await api.post(CREATE_USER_BUDGET, budgetData);
        return response.data;
    } catch (error) {
        console.error("Create budget error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const updateUserBudget = async (budgetId, budgetData) => {
    try {
        const response = await api.put(`${UPDATE_USER_BUDGET}/${budgetId}`, budgetData);
        return response.data;
    } catch (error) {
        console.error("Update budget error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const deleteUserBudget = async (budgetId) => {
  const response = await api.delete(`${DELETE_USER_BUDGET}/${budgetId}`);
  return response.data;
};

export const toggleFavourite = async (listingId) => {
    try {
        const response = await api.post(TOGGLE_FAVOURITE, { listing_id: listingId });
        return response.data;
    } catch (error) {
        console.error("Toggle favourite error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getLocations = async () => {
    try {
        const response = await api.get(GET_LOCATIONS);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw error.response.data || `Server responded with status ${error.response.status}`;
        }
        else if (error.request) {
            throw 'The server did not respond. Please check your network connection.';
        }
        else {
            throw error.message || 'An unexpected error occurred.';
        }
    }
};

export const updateTodoStatus = async (todoId, data) => {
  try {
        const response = await api.put(`${UPDATE_TODO}/${todoId}`, data);
        return response.data;
    
  } catch (error) {
    console.error(" Error updating todo status:", {
      todoId,
      data,
      status: error.response?.status,
      response: error.response?.data,
      message: error.message
    });
    
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update todo status',
      errors: error.response?.data?.errors || null,
    };
  }
};

export const getSettings = async (params = {}) => {
    try {
        const response = await api.get(GET_SETTINGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get settings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const customerSignup = async (customerData) => {
    try {
        const response = await api.post(CUSTOMER_SIGNUP, customerData);
        return response.data;
    } catch (error) {
        console.error("Customer signup error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const verifyVendorOTP = async (otpData) => {
    try {
        const response = await api.post('/api/signup/otp/verify', otpData);
        return response.data;
    } catch (error) {
        console.error("Vendor OTP verification error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const resendVendorOTP = async (resendData) => {
    try {
        const response = await api.post('/api/signup/otp/resend', resendData);
        return response.data;
    } catch (error) {
        console.error("Resend OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const createTodo = async (todoData) => {
  try {    
    const response = await api.post(CREATE_TODO, todoData);
        return response.data;
    
  } catch (error) {
    console.error(" Error creating todo:", {
      data: todoData,
      status: error.response?.status,
      response: error.response?.data,
      message: error.message
    });
    
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to create todo',
      errors: error.response?.data?.errors || null,
    };
  }
};
export const requestAccountDeletion = async ({ email, phone, reason }) => {
    try {
        const response = await api.post(DELETE_ACCOUNT_REQUEST, {
            email,
            phone,
            reason
        });
        return response.data;
    } catch (error) {
        console.error("Account deletion request error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const verifyDeleteAccountOtp = async ({ request_id, email, otp }) => {
    try {
        const response = await api.post(VERIFY_DELETE_ACCOUNT_OTP, {
            request_id,
            email,
            otp
        });
        return response.data;
    } catch (error) {
        console.error("Verify delete account OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const resendDeleteAccountOtp = async ({ request_id, email }) => {
    try {
        const response = await api.post(RESEND_DELETE_ACCOUNT_OTP, {
            request_id,
            email
        });
        return response.data;
    } catch (error) {
        console.error("Resend delete account OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};


export const deleteUserExcel = async (excelId) => {
    try {
        const response = await api.delete(`${DELETE_USER_EXCEL}/${excelId}`);
        return response.data;
    } catch (error) {
        console.error("Delete Excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const listUserExcel = async (params = {}) => {
    try {
        const response = await api.get(LIST_USER_EXCEL, { params });
        return response.data;
    } catch (error) {
        console.error("List user excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const uploadUserExcel = async (formData) => {
    try {
        const response = await api.post(UPLOAD_USER_EXCEL, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error("Upload Excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};