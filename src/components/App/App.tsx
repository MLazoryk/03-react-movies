import { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';

import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';

import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import css from './App.module.css';

export default function App() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: () => fetchMovies(query, page),
    enabled: query !== '',
    placeholderData: (previousData) => previousData,
  });

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1); // Скидаємо на першу сторінку при новому пошуку
  };

  // Функція для переходу на попередню/наступну сторінку
  const handlePrevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  const movies = data?.results || [];
  const totalPages = data?.total_pages || 0;

  if (data && movies.length === 0 && !isLoading) {
    toast.error('No movies found for your request.');
  }

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />
      
      <main className={css.main}>
        {isLoading && <Loader />}
        {isError && <ErrorMessage />}
        
        {!isLoading && !isError && data && (
          <>
            {movies.length > 0 && (
              <MovieGrid movies={movies} onSelect={setSelectedMovie} />
            )}

            {/* НАША ВЛАСНА ПАГІНАЦІЯ */}
            {totalPages > 1 && (
              <div className={css.pagination}>
                <button 
                  onClick={handlePrevPage} 
                  disabled={page === 1}
                  className={css.pageBtn}
                >
                  ←
                </button>
                
                <span className={css.pageInfo}>
                  Page {page} of {totalPages}
                </span>
                
                <button 
                  onClick={handleNextPage} 
                  disabled={page === totalPages}
                  className={css.pageBtn}
                >
                  →
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
      
      <Toaster position="top-right" />
    </div>
  );
}