
export const Button = (props) => {
    const { content, onClick } = props;
    return (
        <button onClick={onClick} className="bg-amber-500 hover:bg-amber-300 px-4 py-2 mx-2 text-white">
        {content}
        </button>
    );

};