import { use, useState } from "react";
import { Button } from "./Button";

const Counter = () => {
   // let count = 0;
   const [count, setCount] = useState(0);

    const increment = () => setCount(count + 1);
    const decrement = () => setCount(count - 1);
  return (
    <div className="mt-8 flex gap-4 items-center">
        <Button content="-" onClick={decrement}/>
        <p>{count}</p>
        <Button content="+" onClick={increment}/>
    </div>
  );
};
export default Counter;
