// import { GoogleAuth } from 'gapi.auth2'; // Make sure to import the correct type from the 'gapi.auth2' module

const initAuth = () => {
  return window.gapi.auth2.init({
    client_id: "529311151119-cafmtip2kvbn0auupjkn7q2ev8k4ih6v.apps.googleusercontent.com", // Paste your client ID here
    scope: "https://www.googleapis.com/auth/analytics.readonly",
  });
};

export default initAuth;


export const checkSignedIn = () => {
  return new Promise((resolve, reject) => {
    initAuth() //calls the previous function
      .then(() => {
        const auth = window.gapi.auth2.getAuthInstance(); //returns the GoogleAuth object
        resolve(auth.isSignedIn.get()); //returns whether the current user is currently signed in
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};