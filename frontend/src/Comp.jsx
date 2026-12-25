import { useState } from "react";
import { Button } from "./Button";

const Comp = () => {
    const [value, setValue] = useState(0);
    const [show, setShow] = useState(true);
    let age = 17;
  return (
  <div>
    <span>{value}</span>
    <p>{age >= 18 ? "You are eligible to drive the car!": "You are not eligible to drive the car!"}</p>
    {show ? <Button onClick={() => setValue(value + 1)} content="Update Value" /> : null}
    <Button onClick={() => setShow(!show)} content="Hide Button" />
  </div>
  );
};

export default Comp
