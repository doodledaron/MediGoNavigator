import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
}

export default function NotificationModal({
  isOpen,
  onClose,
  title,
  message,
  type = "info"
}: NotificationModalProps) {
  if (!isOpen) return null;

  const getColors = () => {
    switch (type) {
      case "success":
        return "bg-green-500 text-white";
      case "warning":
        return "bg-orange-500 text-white";
      case "error":
        return "bg-red-500 text-white";
      default:
        return "bg-medigo-blue-500 text-white";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 mx-6 max-w-sm w-full">
        <div className="text-center">
          <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4", getColors())}>
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2" data-testid="notification-title">
            {title}
          </h3>
          <p className="text-gray-600 mb-6" data-testid="notification-message">
            {message}
          </p>
          <Button 
            onClick={onClose}
            className="w-full medigo-gradient text-white py-3 font-semibold"
            data-testid="button-notification-close"
          >
            Got it!
          </Button>
        </div>
      </div>
    </div>
  );
}
