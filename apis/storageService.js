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
    return true;
  } catch (error) {
    return false;
  }
};

export const logout = async () => {
  try {
    const token = await getToken();
    await AsyncStorage.multiRemove(['token', 'user', 'isLoggedIn']);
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
