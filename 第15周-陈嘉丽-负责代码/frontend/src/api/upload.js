import request from './request';

export const uploadImages = (files) => {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  return request.post('/upload/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
};
