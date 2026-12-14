import { createRoot } from "react-dom/client";
import "../index.css";
import "./admin.css";
const root=createRoot(document.getElementById("root")!);
if(import.meta.env.MODE==="admin-private")
  void import("./PrivateReferenceAdmin").then(({default:Admin})=>root.render(<Admin/>));
else
  void import("./Dashboard").then(({default:Dashboard})=>root.render(<Dashboard/>));
