import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  countUnread: vi.fn(),
  list: vi.fn(),
  markAllRead: vi.fn(),
  markRead: vi.fn(),
  revalidatePath: vi.fn(),
  requireAuth: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/auth/session", () => ({ requireAuth: mocks.requireAuth }));
vi.mock("@/repositories/notification-repository", () => ({
  NotificationRepository: {
    countUnread: mocks.countUnread,
    list: mocks.list,
    markAllRead: mocks.markAllRead,
    markRead: mocks.markRead,
  },
}));
vi.mock("@/services/notifications", () => ({ NotificationService: {} }));

import { getNotifications, markAllRead, markRead } from "@/app/dashboard/notifications/actions";

describe("notification actions", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
    mocks.requireAuth.mockResolvedValue({ id: "user-1" });
  });

  it("loads only the authenticated user's notifications and unread count", async () => {
    mocks.list.mockResolvedValue([]);
    mocks.countUnread.mockResolvedValue(3);

    await expect(getNotifications({ limit: 5 })).resolves.toEqual({
      notifications: [],
      unreadCount: 3,
    });

    expect(mocks.list).toHaveBeenCalledWith("user-1", expect.objectContaining({ limit: 5 }));
    expect(mocks.countUnread).toHaveBeenCalledWith("user-1");
  });

  it("marks notifications read for the authenticated user and refreshes the notification page", async () => {
    await expect(markRead("notification-1")).resolves.toEqual({ success: true });
    await expect(markAllRead()).resolves.toEqual({ success: true });

    expect(mocks.markRead).toHaveBeenCalledWith("user-1", "notification-1");
    expect(mocks.markAllRead).toHaveBeenCalledWith("user-1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard/notifications");
  });
});
