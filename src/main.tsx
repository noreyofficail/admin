import "@fontsource-variable/inter/wght.css";
import "./admin.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { bookingLoader, bookingsLoader, calendarLoader, packageLoader, packagesLoader, panelLoader, photosLoader, textLoader } from "./loaders";
import { BookingDetail, Bookings } from "./pages/Bookings";
import { Calendar } from "./pages/Calendar";
import { PackageEdit, Packages } from "./pages/Packages";
import { Photos } from "./pages/Photos";
import { Account, Login, NotFound, Panel, RouteError } from "./pages/Shell";
import { TextEdit, TextIndex } from "./pages/Text";
import { SvgDefs } from "./ui";

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    id: "panel",
    path: "/",
    loader: panelLoader,
    element: <Panel />,
    errorElement: <RouteError />,
    children: [
      {
        // a page that can't load shows its error inside the panel, with the menu still there
        errorElement: <RouteError />,
        children: [
          { index: true, loader: bookingsLoader, element: <Bookings /> },
          { path: "bookings/:id", loader: bookingLoader, element: <BookingDetail /> },
          { path: "calendar", loader: calendarLoader, element: <Calendar /> },
          { path: "packages", loader: packagesLoader, element: <Packages /> },
          { path: "packages/:id", loader: packageLoader, element: <PackageEdit /> },
          { path: "photos", loader: photosLoader, element: <Photos /> },
          { path: "text", element: <TextIndex /> },
          { path: "text/:key", loader: textLoader, element: <TextEdit /> },
          { path: "account", element: <Account /> },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <SvgDefs />
    <RouterProvider router={router} />
  </StrictMode>,
);
