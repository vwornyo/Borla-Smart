import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Menu,
  Search,
  Settings,
  User,
  LogOut,
  Check,
  Trash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  addMockNotifications,
  type Notification,
} from "@/services/notificationService";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AuthModal from "../auth/AuthModal";

interface HeaderProps {
  userName?: string;
  userAvatar?: string;
  notificationCount?: number;
  isLoggedIn?: boolean;
}

const Header = ({
  userName = "John Doe",
  userAvatar = "",
  notificationCount: initialNotificationCount = 3,
  isLoggedIn = true,
}: HeaderProps) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationCount, setNotificationCount] = useState(
    initialNotificationCount,
  );
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();

  // Mock user ID for demo purposes
  const mockUserId = "user-123";

  // Load notifications when component mounts
  useEffect(() => {
    if (isLoggedIn) {
      // Add some mock notifications for testing
      addMockNotifications(mockUserId);

      // Fetch notifications
      const fetchNotifications = async () => {
        const userNotifications = await getUserNotifications(mockUserId, {
          limit: 10,
          includeRead: true,
        });
        setNotifications(userNotifications);

        // Count unread notifications
        const unreadCount = userNotifications.filter((n) => !n.isRead).length;
        setNotificationCount(unreadCount);
      };

      fetchNotifications();
    }
  }, [isLoggedIn]);

  // Handle marking a notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    await markNotificationAsRead(mockUserId, notificationId);

    // Update the local state
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
    );

    // Update the notification count
    setNotificationCount((prev) => Math.max(0, prev - 1));
  };

  // Handle marking all notifications as read
  const handleMarkAllAsRead = async () => {
    await markAllNotificationsAsRead(mockUserId);

    // Update the local state
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

    // Update the notification count
    setNotificationCount(0);
  };

  // Handle deleting a notification
  const handleDeleteNotification = async (notificationId: string) => {
    await deleteNotification(mockUserId, notificationId);

    // Update the local state
    const notification = notifications.find((n) => n.id === notificationId);
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

    // Update the notification count if the deleted notification was unread
    if (notification && !notification.isRead) {
      setNotificationCount((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-20 items-center justify-between px-4 md:px-6">
          {/* Logo and Mobile Menu */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <span className="text-xl font-bold">B</span>
              </div>
              <span className="text-xl font-bold">Borla</span>
            </Link>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/dashboard"
              className="text-sm font-medium hover:text-primary"
            >
              Dashboard
            </Link>
            <Link
              to="/services"
              className="text-sm font-medium hover:text-primary"
            >
              Services
            </Link>
            <Link
              to="/marketplace"
              className="text-sm font-medium hover:text-primary"
            >
              Marketplace
            </Link>
            <Link
              to="/history"
              className="text-sm font-medium hover:text-primary"
            >
              History
            </Link>
            <Link
              to="/support"
              className="text-sm font-medium hover:text-primary"
            >
              Support
            </Link>
          </nav>

          {/* Search, Notifications, and Profile */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="hidden md:flex relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search..."
                className="rounded-md border border-input bg-background px-3 py-2 pl-8 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {/* Notifications */}
            {isLoggedIn && (
              <Popover
                open={notificationsOpen}
                onOpenChange={setNotificationsOpen}
              >
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {notificationCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground">
                        {notificationCount}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="end">
                  <div className="flex items-center justify-between p-4">
                    <h4 className="font-medium">Notifications</h4>
                    {notificationCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 text-xs text-muted-foreground"
                        onClick={handleMarkAllAsRead}
                      >
                        Mark all as read
                      </Button>
                    )}
                  </div>
                  <Separator />
                  <ScrollArea className="h-[300px]">
                    {notifications.length > 0 ? (
                      <div className="space-y-1 p-0">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`flex items-start p-4 ${!notification.isRead ? "bg-muted/50" : ""}`}
                          >
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">
                                  {notification.title}
                                </p>
                                <div className="flex items-center gap-1">
                                  {!notification.isRead && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6"
                                      onClick={() =>
                                        handleMarkAsRead(notification.id)
                                      }
                                    >
                                      <Check className="h-3 w-3" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() =>
                                      handleDeleteNotification(notification.id)
                                    }
                                  >
                                    <Trash className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {notification.message}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(
                                  notification.createdAt,
                                ).toLocaleString()}
                              </p>
                              {notification.link && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="h-auto p-0 text-xs"
                                  onClick={() => {
                                    navigate(notification.link!);
                                    setNotificationsOpen(false);
                                    handleMarkAsRead(notification.id);
                                  }}
                                >
                                  View details
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center p-4">
                        <p className="text-sm text-muted-foreground">
                          No notifications
                        </p>
                      </div>
                    )}
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            )}

            {/* User Profile */}
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full"
                  >
                    <Avatar>
                      <AvatarImage src={userAvatar} alt={userName} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {userName
                          .split(" ")
                          .map((name) => name[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => setIsAuthModalOpen(true)}>Sign In</Button>
            )}
          </div>
        </div>
      </header>

      <AuthModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        onLoginSuccess={() => console.log("Login successful")}
        onRegisterSuccess={() => console.log("Registration successful")}
      />
    </>
  );
};

export default Header;
