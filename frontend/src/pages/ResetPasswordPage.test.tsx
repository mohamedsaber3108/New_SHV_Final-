import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { authApi } from "@/services/api";
import { renderPage } from "@/test/renderPage";
import ResetPasswordPage from "./ResetPasswordPage";

afterEach(() => vi.restoreAllMocks());

describe("ResetPasswordPage", () => {
  it("request mode: validates the email, then sends it and shows the same answer either way", async () => {
    const send = vi.spyOn(authApi, "resetPasswordRequest").mockResolvedValue({} as never);
    renderPage(<ResetPasswordPage />, { route: "/reset-password" });
    const email = screen.getByLabelText("Email address");
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
    expect(email).toHaveFocus();
    fireEvent.change(email, { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => expect(send).toHaveBeenCalledWith("a@b.co"));
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
  });

  it("confirm mode: sends uid, token and the new password; shows the server error on failure", async () => {
    const confirm = vi
      .spyOn(authApi, "resetPasswordConfirm")
      .mockRejectedValue({ response: { data: { message: "Invalid or expired reset link." } } });
    renderPage(<ResetPasswordPage />, { route: "/reset-password?uid=MQ&token=abc" });
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "secret12" } });
    fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
    await waitFor(() => expect(confirm).toHaveBeenCalledWith("MQ", "abc", "secret12"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid or expired reset link.");
    expect(screen.getByRole("link", { name: "Ask for a new link" })).toHaveAttribute("href", "/reset-password");
  });

  it("renders in Arabic", () => {
    renderPage(<ResetPasswordPage />, { route: "/reset-password", lang: "ar" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("اعمل باسورد جديد");
  });
});
