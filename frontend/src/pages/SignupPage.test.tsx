import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import SignupPage from "./SignupPage";

const signUp = vi.fn();
const updateRole = vi.fn();
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ signUpWithEmail: signUp, updateRole }) }));

afterEach(() => vi.clearAllMocks());

const fill = (name: string, email: string, pw: string) => {
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: name } });
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: pw } });
};

describe("SignupPage", () => {
  it("links labels, autocomplete values and the password rule hint", () => {
    renderPage(<SignupPage />);
    expect(screen.getByLabelText("Full name")).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText("Email address")).toHaveAttribute("autocomplete", "email");
    const pw = screen.getByLabelText("Password");
    expect(pw).toHaveAttribute("autocomplete", "new-password");
    const hint = screen.getByText("Use at least 6 characters.");
    expect(pw.getAttribute("aria-describedby")).toContain(hint.id);
    expect(screen.getByLabelText(/I agree to the/)).toBeInTheDocument();
  });

  it("shows errors and focuses the first invalid field on empty submit", () => {
    renderPage(<SignupPage />);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    const name = screen.getByLabelText("Full name");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveFocus();
    expect(screen.getAllByRole("alert").length).toBe(4);
  });

  it("rejects a password shorter than the backend minimum", () => {
    renderPage(<SignupPage />);
    fill("Sara Ali", "sara@example.com", "12345");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByLabelText("Password")).toHaveFocus();
    expect(screen.getByText("Password must be at least 6 characters.")).toHaveAttribute("role", "alert");
  });

  it("goes to the role step, then shows a server error in an alert", async () => {
    signUp.mockResolvedValue({ error: new Error("An account with this email already exists.") });
    renderPage(<SignupPage />);
    fill("Sara Ali", "sara@example.com", "secret1");
    fireEvent.click(screen.getByLabelText(/I agree to the/));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("heading", { level: 1, name: "What best describes you?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
    expect(signUp).toHaveBeenCalledWith("sara@example.com", "secret1", "Sara Ali");
    await waitFor(() => expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled());
  });

  it("toggles password visibility", () => {
    renderPage(<SignupPage />);
    const pw = screen.getByLabelText("Password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(pw).toHaveAttribute("type", "text");
  });

  it("renders in Arabic", () => {
    renderPage(<SignupPage />, { lang: "ar" });
    expect(screen.getByLabelText("الاسم بالكامل")).toBeInTheDocument();
    expect(screen.getByText("استخدم 6 حروف على الأقل.")).toBeInTheDocument();
  });
});
