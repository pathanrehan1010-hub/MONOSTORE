
const Greetings = (props) => {
    // console.log(props);
    // const name = props.name;
    // const age = props.age;

    let {name, age} = props;
  return (
    <div>
      <p>Welcome {name || "User"}
        {props.isAdmin ? <span className="text-green-700 ml-1">(ADMIN)</span> : null}
      </p>
      <p>Aged ({age})</p>
    </div>
  );
};

export default Greetings;
