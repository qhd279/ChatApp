import useApi from './useApi';

const useFriendship = () => {
  const { post, put, del, loading } = useApi();

  const addFriend = async (userId) => {
    try {
      return await post('/friendship/request', { friend_id: userId });
    } catch (err) {
      alert(err.message);
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      return await put(`/friendship/accept/${requestId}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const declineRequest = async (requestId) => {
    try {
      return await del(`/friendship/decline/${requestId}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const withdrawRequest = async (requestId) => {
    try {
      return await del(`/friendship/withdraw/${requestId}`);
    } catch (err) {
      alert(err.message);
    }
  };

  return {
    addFriend,
    acceptRequest,
    declineRequest,
    withdrawRequest,
    loading
  };
};

export default useFriendship;
