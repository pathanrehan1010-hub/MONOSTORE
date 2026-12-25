import React from "react";
import styles from "./name.module.css";

// const Name = () => {
//     return <p className="text-9xl text-emerald-900">Pathan Rehan</p>;
// };

const Name = () => {
    const p = React.createElement("p", { className: "text-9xl text-emerald-900", onClick: () => console.log("Welcom to JSX!") }, "Pathan");
    return p;
};

export default Name;