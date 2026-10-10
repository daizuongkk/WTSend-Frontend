// Loads Facebook's JS SDK on demand.
//
// Written by hand rather than through react-facebook-login: that package
// declares a React 16 peer dependency, has not been published since 2019, and
// still uses legacy lifecycle methods -- this project is on React 19.
//
// The SDK is fetched only when someone actually presses the button, so a user
// who never signs in with Facebook never loads a third-party script.

const SDK_SRC = "https://connect.facebook.net/en_US/sdk.js";
const SDK_ELEMENT_ID = "facebook-jssdk";

export type FacebookLoginResult = {
  authResponse: { accessToken: string; userID: string } | null;
  status: string;
};

type FacebookSdk = {
  init: (options: {
    appId: string;
    cookie?: boolean;
    xfbml?: boolean;
    version: string;
  }) => void;
  login: (
    callback: (result: FacebookLoginResult) => void,
    options?: { scope: string },
  ) => void;
};

declare global {
  interface Window {
    FB?: FacebookSdk;
    fbAsyncInit?: () => void;
  }
}

export const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID as
  | string
  | undefined;

let loader: Promise<FacebookSdk> | null = null;

export const loadFacebookSdk = (): Promise<FacebookSdk> => {
  if (!facebookAppId) {
    return Promise.reject(
      new Error("VITE_FACEBOOK_APP_ID chưa được cấu hình"),
    );
  }

  // Cached, so pressing the button twice does not inject the script twice.
  if (loader) return loader;

  loader = new Promise<FacebookSdk>((resolve, reject) => {
    if (window.FB) {
      resolve(window.FB);
      return;
    }

    window.fbAsyncInit = () => {
      window.FB?.init({
        appId: facebookAppId,
        cookie: false,
        xfbml: false,
        // Pinned: an unpinned version silently changes the API under us.
        version: "v21.0",
      });
      if (window.FB) {
        resolve(window.FB);
        return;
      }

      // Cache and tag both cleared, so a retry starts from a clean slate
      // rather than finding a script that has already failed to initialise and
      // will never fire again.
      loader = null;
      document.getElementById(SDK_ELEMENT_ID)?.remove();
      reject(new Error("Facebook SDK đã tải nhưng không khởi tạo được"));
    };

    const existing = document.getElementById(SDK_ELEMENT_ID);
    if (existing) {
      // The tag is already in the page, so the fbAsyncInit assigned just above
      // -- it is reassigned on every call -- is what settles this promise when
      // the script initialises. Returning without wiring the failure path left
      // the promise hanging for ever, and every caller awaiting it with it:
      // the Facebook button simply never came back.
      existing.addEventListener("error", () => {
        loader = null;
        existing.remove();
        reject(new Error("Không tải được Facebook SDK"));
      });
      return;
    }

    const script = document.createElement("script");
    script.id = SDK_ELEMENT_ID;
    script.src = SDK_SRC;
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.onerror = () => {
      // Clear the cache so a later attempt can retry rather than resolving a
      // promise that will never settle. The tag goes too, or that retry finds
      // it and waits on a script that is never going to load.
      loader = null;
      script.remove();
      reject(new Error("Không tải được Facebook SDK"));
    };
    document.body.appendChild(script);
  });

  return loader;
};

export const loginWithFacebook = async (): Promise<string> => {
  const sdk = await loadFacebookSdk();

  return new Promise<string>((resolve, reject) => {
    sdk.login(
      (result) => {
        const token = result.authResponse?.accessToken;
        if (token) resolve(token);
        // Covers both a declined dialog and one the user simply closed.
        else reject(new Error("Người dùng đã huỷ đăng nhập Facebook"));
      },
      // email is not granted by default, and the API refuses a profile without
      // one -- the whole app keys identity on the address.
      { scope: "public_profile,email" },
    );
  });
};
