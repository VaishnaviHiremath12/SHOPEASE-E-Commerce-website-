import "./Categories.css";

function Categories({ setCategory, activeCategory }) {
  return (
    <div className="categories">
      {["ALL", "MEN", "WOMEN"].map((cat) => (
        <span
          key={cat}
          className={activeCategory === cat ? "active" : ""}
          onClick={() => setCategory(cat)}
        >
          {cat}
        </span>
      ))}
    </div>
  );
}

export default Categories;
