import toast from 'react-hot-toast';

export const notify = {
  success(message: string) {
    toast.success(message, {
      style: { borderRadius: '10px', color: '#081B30' },
    });
  },
  error(message: string) {
    toast.error(message, {
      style: { borderRadius: '10px', color: '#081B30' },
    });
  },
};
