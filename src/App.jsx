import { useState, useCallback, useRef } from "react";
import "./App.css";
import InfiniteScroll from "./components/InfiniteScroll/InfiniteScroll";

function App() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const controllerRef = useRef(null);

  const getData = useCallback(async (query, pageNumber) => {
    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = new AbortController();

    const response = await fetch(
      "https://openlibrary.org/search.json?" +
        new URLSearchParams({ q: query, page: pageNumber }),
      { signal: controllerRef.current.signal }
    );

    const json = await response.json();
    setData((prevData) => (pageNumber === 1 ? json.docs : [...prevData, ...json.docs]));
    return json;
  }, []);

  const handleInput = useCallback((e) => {
    setQuery(e.target.value);
    setData([]); // Clear old data
  }, []);

  const renderItem = useCallback((item, index, ref) => (
    <div ref={ref} key={index}>
      {item.title}
    </div>
  ), []);

  return (
    <div>
      <input type="text" value={query} onChange={handleInput} />
      <InfiniteScroll
        renderListItem={renderItem}
        getData={getData}
        listData={data}
        query={query}
      />
    </div>
  );
}

export default App;
