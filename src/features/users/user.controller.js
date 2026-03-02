import userService from "./user.service.js";

const search = async (req, res, next) => {
  try {
    const q = req.query.q?.trim() || null;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

    const { message, data, pagination } = await userService.search({ q, page, limit });

    res.status(200).json({ message, data, pagination });
  } catch (error) {
    next(error);
  }
};

const getByUsername = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { message, data } = await userService.getByUsername(username);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { message, data } = await userService.update(username, req.body);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { message } = await userService.remove(username);
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

const verifyUser = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { message, data } = await userService.verifyUser(username);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const resetTotp = async (req, res, next) => {
  try {
    const { username } = req.params;
    const { message } = await userService.resetTotp(username);
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { username } = req.user;
    const { message, data } = await userService.updateMe(username, req.body);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { username } = req.user;
    const { message, data } = await userService.getByUsername(username);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { username } = req.user;
    const { message } = await userService.changePassword(username, req.body);
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

export default { search, getByUsername, update, updateMe, changePassword, remove, verifyUser, resetTotp, getMe };
