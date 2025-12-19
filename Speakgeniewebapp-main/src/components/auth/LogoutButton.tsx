import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/config';

interface LogoutButtonProps {
  className?: string;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ className = '' }) => {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <button
      onClick={handleLogout}
      className={`text-red-500 hover:text-red-600 font-medium ${className}`}
    >
      Logout
    </button>
  );
};

export default LogoutButton;