import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import LoginPage from "./LoginPage";

const signIn = vi.fn();
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ signInWithEmail: signIn }) }));

afterEach(() => vi.clearAllMocks());

describe("LoginPage", () => {
  it("links labels to inputs with the right autocomplete", () => {
    renderPage(<LoginPage />);
    const email = screen.getByLabelText("Email address");
    const pw = screen.getByLabelText("Password");
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(email).toHaveAttribute("dir", "ltr");
    expect(pw).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("shows linked errors and focuses the first invalid field on empty submit", () => {
    renderPage(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    const email = screen.getByLabelText("Email address");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveFocus();
    const err = screen.getByText("Enter your email address.");
    expect(err).toHaveAttribute("role", "alert");
    expect(email.getAttribute("aria-describedby")).toBe(err.id);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("shows a server error in an alert and re-enables the button", async () => {
    signIn.mockResolvedValue({ error: new Error("No active account found.") });
    renderPage(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No active account found.");
    await waitFor(() => expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled());
  });

  it("disables the button and sets aria-busy while sending", async () => {
    signIn.mockReturnValue(new Promise(() => {}));
    renderPage(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    const btn = await screen.findByRole("button", { name: "Signing in…" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("toggles password visibility with an accessible name", () => {
    renderPage(<LoginPage />);
    const pw = screen.getByLabelText("Password");
    expect(pw).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(pw).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
  });

  it("hides Google sign-in while the flag is off", () => {
    renderPage(<LoginPage />);
    expect(screen.queryByText("Continue with Google")).toBeNull();
  });

  it("renders in Arabic with Arabic labels", () => {
    renderPage(<LoginPage />, { lang: "ar" });
    expect(screen.getByLabelText("البريد الإلكتروني")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("أهلاً بيك تاني");
  });
});
