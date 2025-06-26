/** @format */

import axios from "axios";
import { useEffect } from "react";

export function useAuth() {
  // Wrap in custom hook for state management
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    } // Moved inside useEffect

    const checkAuth = async () => {
      const token = localStorage.getItem("access_token");

      if (token) {
        try {
          // Added try block
          
          await axios.post("http://localhost:8000/api/token_verify/", {
            token,
          });

          const { data } = await axios.get("http://localhost:8000/api/user");
          setUser(data);
        } catch (error) {
          console.error(error);

          try {
            const refreshToken = localStorage.getItem("refresh_token");
            if (refreshToken) {
              //  URL and payload structure
              const { data } = await axios.post(
                "http://localhost:8000/api/token_refresh/",
                { refresh: refreshToken }
              );

              //  'acess' -> 'access'
              localStorage.setItem("access_token", data.access);

              // Fixed URL
              const userRes = await axios.get("http://localhost:8000/api/user");
              setUser(userRes.data);
            }
          } catch (refreshError) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            alert(refreshError);
          }
        }
      }
    };
    checkAuth();
  }, []); // Uncommented dependency array

  // Login function
  const login = async (email, password) => {
    try {
      // Fixed URL and removed '@'
      const { data } = await axios.post("http://localhost:8000/api/token", {
        email,
        password,
      });

      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);

      // Fixed endpoint URL and response handling
      const userRes = await axios.get("http://localhost:8000/api/user");
      setUser(userRes.data); // Fixed variable name
      localStorage.setItem("user", JSON.stringify(userRes.data));
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  // Logout function
  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      try {
        // Fixed endpoint URL
        await axios.post("http://localhost:8000/api/auth/token/blacklist", {
          refresh: refreshToken,
        });
      } catch (error) {
        console.error("Logout error:", error);
      }
    }
    // Fixed multi-line removeItem calls
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
  };

  return { user, isAuthenticated, login, logout };
}
















// import axios from "axios";
// import { useEffect } from "react";

// // useEffect
//  useEffect(() => {
//     const storedUser = localStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//       setIsAuthenticated(true);
    

// const checkAuth = async () => {
//   const token = localStorage.getItem("access_token");

//   if (token) {
//    // verify token in localStorage with token on databse is thesame

//    await axios.post("@localhost/api/token_verify/", {token});

//    const {data} = await axios.get("@localhost/api/user");
//    setUser(data);
//   } catch (error) {
//     // incase where the token has Expired, try refreshing
//     // logic to catch error incase access token wasnt gotten 
//     console.error(error);

//     // acessing refresh token if access token is invalid 
//     try {
//       const refreshToken = localStorage.getItem("refresh_token");

//       if (refreshToken) {
//         const {data} = await axios.post("@localhost/api/token_refresh/", {
//           refresh: refreshToken,
//         }
//       );
//       localStorage.setItem("access_token", data.acess);
//       const userRes = await axios.get("@localhost/api/user");
//       setUser(userRes.data);
//       }

//     } catch (refreshError) {
//       // due to refresh failure , clear tokens 
//       localStorage.removeItem("access_token");
//       localStorage.removeItem("refresh_token");
//       alert(refreshError)
//     }
//   }
// };
// checkAuth();
// // }, []);

// // log in function 
// const login = async (email,password) => {
//   const {data} = await axios.post("@http://localhost:8000/api/token", {
//     email,
//     password,
//   });

//   localStorage.setItem("access_token", data.access);
//   localStorage.setItem("refresh_token", data.refresh);

//   const {userData} = await axios.post("@localhost/api/user", {data});
//   setUser(userData);
// };


// // log out function 
// const logout = async () => {
//   const refreshToken = localStorage.getItem("refresh_token");
//   if (refreshToken) {
//     try {
//       await axios.post("/api/auth/token/blacklist", {
//         refresh:refreshToken,
//       });
//     } catch (error) {
//       console.error("Logout error:", error);
//     }
//   }
//   localStorage.removeItem
//   ("access_token");
//   localStorage.removeItem
//   ("refresh_token");
//   setUser(null);
// };