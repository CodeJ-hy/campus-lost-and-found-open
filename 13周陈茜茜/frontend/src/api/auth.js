import request from './request';

export default {
  register(data) { return request.post('/auth/register', data); },
  login(data)    { return request.post('/auth/login', data); },
  profile()      { return request.get('/auth/profile'); }
};
