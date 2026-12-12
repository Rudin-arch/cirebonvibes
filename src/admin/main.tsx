import { createRoot } from "react-dom/client";
import "../index.css";
import "./admin.css";
void import("./Dashboard").then(({default:Dashboard})=>createRoot(document.getElementById("root")!).render(<Dashboard/>));
