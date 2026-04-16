import AsyncStorage from '@react-native-async-storage/async-storage';

export const storeToken = async (token) => {
  try {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('isLoggedIn', 'true');
    return true;
  } catch (error) {
    return false;
  }
};

export const getToken = async () => {
  try {
    return await AsyncStorage.getItem('token');
  } catch (error) {
    return null;
  }
};

export const storeUser = async (user) => {
  try {
    await AsyncStorage.setItem('user', JSON.stringify(user));
    return true;
  } catch (error) {
    return false;
  }
};

export const getUser = async () => {
  try {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    return null;
  }
};

export const isLoggedIn = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const loginStatus = await AsyncStorage.getItem('isLoggedIn');
    return token !== null && loginStatus === "true";
  } catch (error) {
    return false;
  }
};

export const storeLoginData = async (data) => {
  try {
    if (data.token) {
      await storeToken(data.token);
    }
    if (data.user) {
      await storeUser(data.user);
    }
    // 🔥 IMPORTANT: Clear guest user type when real user logs in
    await AsyncStorage.removeItem('userType');
    await AsyncStorage.setItem('isLoggedIn', 'true');
    return true;
  } catch (error) {
    return false;
  }
};

export const logout = async () => {
  try {
    const token = await getToken();
    await AsyncStorage.multiRemove(['token', 'user', 'isLoggedIn', 'userType']);
    return true;
  } catch (error) {
    return false;
  }
};

export const getAuthData = async () => {
  try {
    const [token, userString] = await AsyncStorage.multiGet(['token', 'user']);
    return {
      token: token[1],
      user: userString[1] ? JSON.parse(userString[1]) : null
    };
  } catch (error) {
    return { token: null, user: null };
  }
};

export const loginAsGuest = async () => {
  try {
    await AsyncStorage.setItem('userType', 'guest');
    await AsyncStorage.setItem('isLoggedIn', 'false');
    // Clear any existing token/user
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    return true;
  } catch (error) {
    return false;
  }
};

export const isGuestUser = async () => {
  try {
    const userType = await AsyncStorage.getItem('userType');
    const isLoggedInValue = await AsyncStorage.getItem('isLoggedIn');
    // User is guest only if userType is 'guest' AND isLoggedIn is 'false'
    return userType === 'guest' && isLoggedInValue !== 'true';
  } catch (error) {
    return false;
  }
};

// Add this new function to clear guest data
export const clearGuestData = async () => {
  try {
    await AsyncStorage.removeItem('userType');
    return true;
  } catch (error) {
    return false;
  }
};