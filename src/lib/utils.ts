import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatOnlineTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return "Vừa xong";
  }

  if (minutes < 60) {
    return `${minutes} phút`;
  }

  if (hours < 24) {
    return `${hours} giờ`;
  }

  if (days < 7) {
    return `${days} ngày`;
  }

  return date.toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
};
export const formatMessageTime = (date: Date) => {
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timeStr = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isToday) {
    return timeStr;
  }

  if (isYesterday) {
    return `Hôm qua lúc ${timeStr}`;
  }

  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 7) {
    const weekday = date.toLocaleDateString("vi-VN", {
      weekday: "long",
    });

    return `${weekday} lúc ${timeStr}`;
  }

  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getDate()} Tháng ${date.getMonth() + 1} lúc ${timeStr}`;
  }

  return `${date.getDate()} Tháng ${
    date.getMonth() + 1
  }, ${date.getFullYear()} lúc ${timeStr}`;
};
export const formatSeenTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return "đã xem vừa xong";
  }

  if (minutes < 60) {
    return `đã xem ${minutes} phút trước`;
  }

  if (hours < 24) {
    return `đã xem ${hours} giờ trước`;
  }

  const isYesterday = days === 1;

  const timeStr = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isYesterday) {
    return `đã xem hôm qua lúc ${timeStr}`;
  }

  if (days < 7) {
    const weekday = date.toLocaleDateString("vi-VN", {
      weekday: "long",
    });

    return `đã xem ${weekday} lúc ${timeStr}`;
  }

  if (date.getFullYear() === now.getFullYear()) {
    return `đã xem ${date.getDate()} Tháng ${
      date.getMonth() + 1
    } lúc ${timeStr}`;
  }

  return `đã xem ${date.getDate()} Tháng ${
    date.getMonth() + 1
  }, ${date.getFullYear()} lúc ${timeStr}`;
};
