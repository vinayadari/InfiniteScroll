import { useEffect, useRef, useState, useCallback } from "react";

export default function InfiniteScroll({ renderListItem, getData, listData, query }) {
  const pageNumber = useRef(1);
  const [loading, setLoading] = useState(false);
  const observer = useRef(null);

  const fetchData = useCallback(() => {
    setLoading(true);
    getData(query, pageNumber.current).finally(() => {
      setLoading(false);
    });
  }, [query, getData]);

  const lastElementObserver = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          pageNumber.current += 1;
          fetchData();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, fetchData]
  );

  const renderList = useCallback(() => {
    return listData.map((item, index) => {
      if (index === listData.length - 1) {
        return renderListItem(item, index, lastElementObserver);
      }
      return renderListItem(item, index, null);
    });
  }, [listData, renderListItem, lastElementObserver]);

  useEffect(() => {
    pageNumber.current = 1; // Reset when query changes
    fetchData();
  }, [query, fetchData]);

  return (
    <>
      {renderList()}
      {loading && <div>Loading...</div>}
    </>
  );
}
