export const englishMessages = {
  "app.title": "DrinkTurn",
  "app.description": "A foundation for shared recurring responsibilities.",
  "app.brand": "DRINKTURN",
  "shell.heading": "Project foundation",
  "shell.description":
    "The application foundation is ready for the next implementation milestone.",
  "theme.switchToLight": "Switch to light mode",
  "theme.switchToDark": "Switch to dark mode",
  "common.close": "Close",
  "common.dismiss": "Dismiss",
  "common.moveUp": "Move up",
  "common.moveDown": "Move down",
  "participant.moveUp": "Move {participant} up",
  "participant.moveDown": "Move {participant} down",
  "participant.count": {
    one: "{count} participant",
    other: "{count} participants",
  },
  "auth.login.title": "Sign in",
  "auth.login.description": "Sign in to manage your DrinkTurn account.",
  "auth.login.email": "Email",
  "auth.login.password": "Password",
  "auth.login.submit": "Sign in",
  "auth.login.forgotPassword": "Forgot password?",
  "auth.login.createAccount": "Create an account",
  "auth.login.error":
    "Sign-in failed. Check your details or request a password reset.",
  "auth.login.message.checkEmail":
    "If an account can be registered, check your email to continue.",
  "auth.login.message.emailConfirmed":
    "Your email is confirmed. You can sign in now.",
  "auth.login.message.passwordUpdated":
    "Your password has been updated. Sign in with the new password.",
  "auth.register.title": "Create your account",
  "auth.register.description":
    "We’ll send an email confirmation link before your account is ready.",
  "auth.register.email": "Email",
  "auth.register.password": "Password",
  "auth.register.passwordHint": "Use at least 12 characters.",
  "auth.register.submit": "Register",
  "auth.register.error":
    "Registration could not be completed. Check the details and try again.",
  "auth.register.alreadyRegistered": "Already registered?",
  "auth.register.signIn": "Sign in",
  "auth.forgot.title": "Reset your password",
  "auth.forgot.description":
    "Enter your account email. If it is registered, we’ll send a reset link.",
  "auth.forgot.email": "Email",
  "auth.forgot.submit": "Send reset link",
  "auth.forgot.message":
    "If an account exists for that address, a reset link is on its way.",
  "auth.forgot.backToSignIn": "Back to sign in",
  "auth.update.title": "Choose a new password",
  "auth.update.description":
    "Use at least 12 characters for your new password.",
  "auth.update.password": "New password",
  "auth.update.confirmPassword": "Confirm new password",
  "auth.update.submit": "Update password",
  "auth.update.error":
    "The password could not be updated. Check the reset link and try again.",
  "owner.navigation.label": "Owner navigation",
  "owner.navigation.dashboard": "Dashboard",
  "owner.navigation.setup": "Mini-app setup",
  "owner.navigation.signOut": "Sign out",
  "owner.dashboard.title": "Your dashboard",
  "owner.dashboard.description":
    "Manage your mini-apps and their public pages.",
  "owner.dashboard.create": "Set up a mini-app",
  "owner.dashboard.emptyTitle": "No mini-apps yet",
  "owner.dashboard.emptyDescription":
    "Create your first mini-app to start setting up a responsibility rotation.",
  "owner.dashboard.openPublic": "Open public page",
  "miniApp.setup.title": "Set up your mini-app",
  "miniApp.setup.description":
    "Create a private workspace for your responsibility rotation.",
  "miniApp.setup.name": "Mini-app name",
  "miniApp.setup.nameHint": "Choose a name people will recognize.",
  "miniApp.setup.create": "Create mini-app",
  "miniApp.setup.apps": "Your mini-apps",
  "miniApp.setup.empty": "You have not created a mini-app yet.",
  "miniApp.setup.created": "Your mini-app was created.",
  "miniApp.setup.error.publication":
    "The publication setting could not be changed.",
  "miniApp.setup.published": "Published",
  "miniApp.setup.unpublished": "Unpublished",
  "miniApp.setup.publish": "Publish",
  "miniApp.setup.unpublish": "Unpublish",
  "miniApp.setup.copy": "Copy public URL",
  "miniApp.setup.copied": "URL copied.",
  "miniApp.setup.copyFallback":
    "Copy is unavailable. Select and copy this URL:",
  "miniApp.setup.error.limit":
    "You have reached the mini-app limit for your account.",
  "miniApp.setup.error.conflict":
    "A unique public URL could not be reserved. Try again.",
  "miniApp.setup.error.invalid": "Enter a valid mini-app name.",
  "miniApp.setup.error.generic":
    "The mini-app could not be created. Try again.",
  "miniApp.public.cycle": "Rotation {sequence}",
  "miniApp.public.waitingCycle": "The owner has not started a rotation yet.",
  "miniApp.public.schedule": "Current schedule",
  "miniApp.public.emptySchedule": "No assignments are available yet.",
  "miniApp.public.assignment": "{date}: {assignee} ({status})",
} as const;
