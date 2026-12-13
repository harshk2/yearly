import NavIcon from "./NavIcon";

function Brand() {
  return (
    <div className="brand">
      <span className="brand__mark" aria-hidden="true">
        <NavIcon name="leaf" size={20} />
      </span>
      <span className="brand__text">
        <span className="brand__name">Yearly</span>
        <span className="brand__tag">Your year, gently planned</span>
      </span>
    </div>
  );
}

export default Brand;
