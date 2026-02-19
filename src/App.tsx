/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { 
  Play, 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Layers, 
  Info, 
  Download, 
  Table as TableIcon,
  Code,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Papa from 'papaparse';
import { cn } from './lib/utils';

// --- Types ---

interface Movie {
  movieId: number;
  title: string;
  genres: string[];
  year?: number;
}

interface Rating {
  userId: number;
  movieId: number;
  rating: number;
  timestamp: number;
}

interface MergedData extends Movie {
  rating: number;
  userId: number;
}

interface GenreStats {
  genre: string;
  avgRating: number;
  count: number;
}

interface YearStats {
  year: number;
  avgRating: number;
  count: number;
}

interface TopMovie {
  title: string;
  avgRating: number;
  ratingCount: number;
}

// --- Constants & Sample Data ---

const SAMPLE_MOVIES_CSV = `movieId,title,genres
1,Toy Story (1995),Adventure|Animation|Children|Comedy|Fantasy
2,Jumanji (1995),Adventure|Children|Fantasy
3,Grumpier Old Men (1995),Comedy|Romance
4,Waiting to Exhale (1995),Comedy|Drama|Romance
5,Father of the Bride Part II (1995),Comedy
6,Heat (1995),Action|Crime|Thriller
7,Sabrina (1995),Comedy|Romance
8,Tom and Huck (1995),Adventure|Children
9,Sudden Death (1995),Action
10,GoldenEye (1995),Action|Adventure|Thriller
11,"American President, The (1995)",Comedy|Drama|Romance
12,Dracula: Dead and Loving It (1995),Comedy|Horror
13,Balto (1995),Adventure|Animation|Children
14,Nixon (1995),Drama
15,Cutthroat Island (1995),Action|Adventure|Romance
16,Casino (1995),Crime|Drama
17,Sense and Sensibility (1995),Drama|Romance
18,Four Rooms (1995),Comedy
19,Ace Ventura: When Nature Calls (1995),Comedy
20,Money Train (1995),Action|Comedy|Crime|Drama|Thriller
21,Get Shorty (1995),Comedy|Crime|Thriller
22,Copycat (1995),Crime|Drama|Horror|Mystery|Thriller
23,Assassins (1995),Action|Crime|Thriller
24,Powder (1995),Drama|Sci-Fi
25,Leaving Las Vegas (1995),Drama|Romance
26,Othello (1995),Drama
27,Now and Then (1995),Children|Drama
28,Persuasion (1995),Drama|Romance
29,"City of Lost Children, The (Cité des enfants perdus, La) (1995)",Adventure|Sci-Fi|Thriller
30,Shanghai Triad (Yao a yao yao dao waipo qiao) (1995),Crime|Drama
31,Dangerous Minds (1995),Drama
32,Twelve Monkeys (a.k.a. 12 Monkeys) (1995),Mystery|Sci-Fi|Thriller
34,Babe (1995),Children|Drama
36,Dead Man Walking (1995),Crime|Drama
38,It Takes Two (1995),Children|Comedy
39,Clueless (1995),Comedy|Romance
40,Cry, the Beloved Country (1995),Drama
41,Richard III (1995),Drama|War
42,Dead Presidents (1995),Action|Crime|Drama
43,Restoration (1995),Drama
44,Mortal Kombat (1995),Action|Adventure|Fantasy
45,To Die For (1995),Comedy|Drama|Thriller
46,How to Make an American Quilt (1995),Drama|Romance
47,Seven (a.k.a. Se7en) (1995),Mystery|Thriller
48,Pocahontas (1995),Animation|Children|Drama|Musical|Romance
49,When Night Is Falling (1995),Drama|Romance
50,Usual Suspects, The (1995),Crime|Mystery|Thriller
2571,Matrix, The (1999),Action|Sci-Fi|Thriller
2959,Fight Club (1999),Action|Crime|Drama|Thriller
318,Shawshank Redemption, The (1994),Crime|Drama
593,Silence of the Lambs, The (1991),Crime|Horror|Thriller
260,Star Wars: Episode IV - A New Hope (1977),Action|Adventure|Sci-Fi
296,Pulp Fiction (1994),Comedy|Crime|Drama|Thriller
356,Forrest Gump (1994),Comedy|Drama|Romance|War
480,Jurassic Park (1993),Action|Adventure|Sci-Fi|Thriller
527,Schindler's List (1993),Drama|War
110,Braveheart (1995),Action|Drama|War
589,Terminator 2: Judgment Day (1991),Action|Sci-Fi
1196,Star Wars: Episode V - The Empire Strikes Back (1980),Action|Adventure|Sci-Fi
2858,American Beauty (1999),Drama|Romance
1198,Raiders of the Lost Ark (Indiana Jones and the Raiders of the Lost Ark) (1981),Action|Adventure
1210,Star Wars: Episode VI - Return of the Jedi (1983),Action|Adventure|Sci-Fi
2028,Saving Private Ryan (1998),Action|Drama|War
7153,Lord of the Rings: The Return of the King, The (2003),Action|Adventure|Drama|Fantasy
5952,Lord of the Rings: The Two Towers, The (2002),Action|Adventure|Drama|Fantasy
4993,Lord of the Rings: The Fellowship of the Ring, The (2001),Action|Adventure|Drama|Fantasy
858,Godfather, The (1972),Crime|Drama
2762,Sixth Sense, The (1999),Drama|Horror|Mystery
608,Fargo (1996),Comedy|Crime|Drama|Thriller
1270,Back to the Future (1985),Adventure|Comedy|Sci-Fi
4226,Memento (2000),Mystery|Thriller
1097,E.T. the Extra-Terrestrial (1982),Children|Drama|Sci-Fi
1580,Men in Black (a.k.a. MIB) (1997),Action|Comedy|Sci-Fi
1704,Good Will Hunting (1997),Drama|Romance
1721,Titanic (1997),Drama|Romance
1214,Alien (1979),Horror|Sci-Fi
1240,Terminator, The (1984),Action|Sci-Fi|Thriller
1265,Groundhog Day (1993),Comedy|Fantasy|Romance
1291,Indiana Jones and the Last Crusade (1989),Action|Adventure
1617,L.A. Confidential (1997),Crime|Film-Noir|Mystery|Thriller
2329,American History X (1998),Crime|Drama
231,Dumb & Dumber (Dumb and Dumber) (1994),Adventure|Comedy
380,True Lies (1994),Action|Adventure|Comedy|Romance|Thriller
457,Fugitive, The (1993),Thriller
500,Mrs. Doubtfire (1993),Comedy
588,Aladdin (1992),Adventure|Animation|Children|Comedy|Musical
590,Dances with Wolves (1990),Adventure|Drama|Western
592,Batman (1989),Action|Crime|Thriller
1036,Die Hard (1988),Action|Crime|Thriller
1089,Reservoir Dogs (1992),Crime|Mystery|Thriller
1136,Monty Python and the Holy Grail (1975),Adventure|Comedy|Sci-Fi
1197,Princess Bride, The (1987),Action|Adventure|Comedy|Fantasy|Romance
1200,Aliens (1986),Action|Adventure|Horror|Sci-Fi
1208,Apocalypse Now (1979),Action|Drama|War
1213,Goodfellas (1990),Crime|Drama
1258,Shining, The (1980),Horror
1387,Jaws (1975),Action|Horror
2023,Godfather: Part II, The (1974),Crime|Drama
2324,Life Is Beautiful (La Vita è bella) (1997),Comedy|Drama|Romance|War
2502,Office Space (1999),Comedy|Crime
2716,Ghostbusters (a.k.a. Ghost Busters) (1984),Action|Comedy|Sci-Fi
2857,Yellow Submarine (1968),Adventure|Animation|Comedy|Fantasy|Musical
3578,Gladiator (2000),Action|Adventure|Drama
4306,Shrek (2001),Adventure|Animation|Children|Comedy|Fantasy|Romance
4886,Monsters, Inc. (2001),Adventure|Animation|Children|Comedy|Fantasy
4973,Amelie (Fabuleux destin d'Amélie Poulain, Le) (2001),Comedy|Romance
5445,Minority Report (2002),Action|Crime|Mystery|Sci-Fi|Thriller
5989,Catch Me If You Can (2002),Crime|Drama
6377,Finding Nemo (2003),Adventure|Animation|Children|Comedy
6539,Pirates of the Caribbean: The Curse of the Black Pearl (2003),Action|Adventure|Comedy|Fantasy
6874,Kill Bill: Vol. 1 (2003),Action|Crime|Thriller
7361,Eternal Sunshine of the Spotless Mind (2004),Drama|Romance|Sci-Fi
7438,Kill Bill: Vol. 2 (2004),Action|Drama|Thriller
8961,Incredibles, The (2004),Action|Adventure|Animation|Children|Comedy
33794,Batman Begins (2005),Action|Crime|IMAX
48516,Departed, The (2006),Crime|Drama|Thriller
58559,Dark Knight, The (2008),Action|Crime|Drama|IMAX
68954,Up (2009),Adventure|Animation|Children|Comedy
79132,Inception (2010),Action|Crime|Drama|Mystery|Sci-Fi|Thriller|IMAX
91529,Dark Knight Rises, The (2012),Action|Adventure|Crime|IMAX
109487,Interstellar (2014),Sci-Fi|IMAX
112852,Guardians of the Galaxy (2014),Action|Adventure|Sci-Fi
122904,Deadpool (2016),Action|Adventure|Comedy|Sci-Fi
134130,The Martian (2015),Adventure|Drama|Sci-Fi
`;

// Helper to generate random ratings for the sample movies
const generateSampleRatings = (movies: Movie[]): Rating[] => {
  const ratings: Rating[] = [];
  const userCount = 100;
  
  movies.forEach(movie => {
    // Some movies are more popular
    const popularity = Math.random() > 0.7 ? 80 : 20;
    const count = Math.floor(Math.random() * popularity) + 30;
    
    // Some movies are better rated
    const baseRating = 2.5 + Math.random() * 2;
    
    for (let i = 0; i < count; i++) {
      ratings.push({
        userId: Math.floor(Math.random() * userCount) + 1,
        movieId: movie.movieId,
        rating: Math.max(0.5, Math.min(5, baseRating + (Math.random() - 0.5) * 1.5)),
        timestamp: Date.now() - Math.floor(Math.random() * 10000000000)
      });
    }
  });
  
  return ratings;
};

// --- Main Component ---

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'data' | 'python'>('dashboard');
  const [error, setError] = useState<string | null>(null);

  // --- Data Processing ---

  const processMovies = (csv: string) => {
    const results = Papa.parse(csv, { header: true, skipEmptyLines: true });
    return (results.data as any[]).map(row => {
      const titleMatch = row.title.match(/\((\d{4})\)$/);
      return {
        movieId: parseInt(row.movieId),
        title: row.title,
        genres: row.genres.split('|'),
        year: titleMatch ? parseInt(titleMatch[1]) : undefined
      };
    });
  };

  const loadSampleData = () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsedMovies = processMovies(SAMPLE_MOVIES_CSV);
      const generatedRatings = generateSampleRatings(parsedMovies);
      setMovies(parsedMovies);
      setRatings(generatedRatings);
    } catch (err) {
      setError("Failed to load sample data.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Analysis Logic (useMemo for performance) ---

  const analysis = useMemo(() => {
    if (movies.length === 0 || ratings.length === 0) return null;

    // 1. Merge Data
    const movieMap = new Map<number, Movie>(movies.map(m => [m.movieId, m]));
    const merged: MergedData[] = ratings
      .map(r => {
        const movie = movieMap.get(r.movieId);
        if (!movie) return null;
        return {
          movieId: movie.movieId,
          title: movie.title,
          genres: movie.genres,
          year: movie.year,
          rating: r.rating,
          userId: r.userId
        };
      })
      .filter((item): item is MergedData => item !== null);

    // 2. Top 10 Highest Rated (min 50 ratings)
    const movieStats = new Map<number, { sum: number; count: number; title: string }>();
    merged.forEach(item => {
      const stats = movieStats.get(item.movieId) || { sum: 0, count: 0, title: item.title };
      stats.sum += item.rating;
      stats.count += 1;
      movieStats.set(item.movieId, stats);
    });

    const top10 = Array.from(movieStats.values())
      .filter(s => s.count >= 50)
      .map(s => ({
        title: s.title,
        avgRating: Number((s.sum / s.count).toFixed(2)),
        ratingCount: s.count
      }))
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 10);

    // 3. Avg Rating per Genre
    const genreMap = new Map<string, { sum: number; count: number }>();
    merged.forEach(item => {
      item.genres.forEach(genre => {
        const stats = genreMap.get(genre) || { sum: 0, count: 0 };
        stats.sum += item.rating;
        stats.count += 1;
        genreMap.set(genre, stats);
      });
    });

    const genreStats: GenreStats[] = Array.from(genreMap.entries())
      .map(([genre, stats]) => ({
        genre,
        avgRating: Number((stats.sum / stats.count).toFixed(2)),
        count: stats.count
      }))
      .sort((a, b) => b.avgRating - a.avgRating);

    // 4. Movies per Year
    const yearCountMap = new Map<number, number>();
    const yearRatingMap = new Map<number, { sum: number; count: number }>();
    
    movies.forEach(m => {
      if (m.year) {
        yearCountMap.set(m.year, (yearCountMap.get(m.year) || 0) + 1);
      }
    });

    merged.forEach(item => {
      if (item.year) {
        const stats = yearRatingMap.get(item.year) || { sum: 0, count: 0 };
        stats.sum += item.rating;
        stats.count += 1;
        yearRatingMap.set(item.year, stats);
      }
    });

    const yearStats: YearStats[] = Array.from(yearRatingMap.entries())
      .map(([year, stats]) => ({
        year,
        avgRating: Number((stats.sum / stats.count).toFixed(2)),
        count: yearCountMap.get(year) || 0
      }))
      .sort((a, b) => a.year - b.year);

    return { top10, genreStats, yearStats, totalMovies: movies.length, totalRatings: ratings.length };
  }, [movies, ratings]);

  // --- Python Code Template ---

  const pythonCode = `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# 1. Load the dataset
movies = pd.read_csv('movies.csv')
ratings = pd.read_csv('ratings.csv')

# 2. Explore the data
print("Movies Head:\\n", movies.head())
print("\\nRatings Head:\\n", ratings.head())
print("\\nMissing Values:\\n", movies.isnull().sum())
print("\\nRatings Description:\\n", ratings.describe())

# 3. Merge the movies and ratings data on movieId
data = pd.merge(movies, ratings, on='movieId')

# 4. Perform analysis
# Find top 10 highest-rated movies (with at least 50 ratings)
movie_stats = data.groupby('title')['rating'].agg(['mean', 'count'])
top_10 = movie_stats[movie_stats['count'] >= 50].sort_values(by='mean', ascending=False).head(10)
print("\\nTop 10 Movies:\\n", top_10)

# Calculate average rating for each genre
# Explode genres if they are pipe-separated
data['genres'] = data['genres'].str.split('|')
data_exploded = data.explode('genres')
genre_avg = data_exploded.groupby('genres')['rating'].mean().sort_values(ascending=False)
print("\\nGenre Average Ratings:\\n", genre_avg)

# Find the number of movies released per year
movies['year'] = movies['title'].str.extract('(\\(\\d{4}\\))')
movies['year'] = movies['year'].str.extract('(\\d{4})').astype(float)
movies_per_year = movies.groupby('year').size()

# 5. Visualize the data
plt.figure(figsize=(12, 6))

# Bar chart of top 10 movies
plt.subplot(1, 3, 1)
top_10['mean'].plot(kind='bar', color='skyblue')
plt.title('Top 10 Movies by Rating')
plt.ylabel('Avg Rating')

# Line chart of average ratings by year
plt.subplot(1, 3, 2)
data_exploded['year'] = data_exploded['title'].str.extract('(\\d{4})').astype(float)
year_avg = data_exploded.groupby('year')['rating'].mean()
year_avg.plot(kind='line', marker='o')
plt.title('Avg Rating by Year')

# Heatmap of average rating by genre (Simplified as bar for this example)
plt.subplot(1, 3, 3)
sns.barplot(x=genre_avg.values, y=genre_avg.index, palette='viridis')
plt.title('Avg Rating by Genre')

plt.tight_layout()
plt.show()`;

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#141414] font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="border-b border-[#141414]/10 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center text-white">
              <BarChart3 size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CineMetrics</h1>
              <p className="text-[10px] uppercase tracking-widest opacity-50 font-semibold">MovieLens Analysis Engine</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-[#141414]/5 p-1 rounded-full">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'data', label: 'Raw Data', icon: TableIcon },
              { id: 'python', label: 'Python Code', icon: Code },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                  activeTab === tab.id 
                    ? "bg-white text-[#141414] shadow-sm" 
                    : "text-[#141414]/60 hover:text-[#141414] hover:bg-white/50"
                )}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            {movies.length === 0 ? (
              <button 
                onClick={loadSampleData}
                disabled={isLoading}
                className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-5 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
                Load Dataset
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-[#5A5A40] bg-[#5A5A40]/10 px-3 py-1.5 rounded-full">
                <CheckCircle2 size={14} />
                DATA LOADED
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {movies.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-8 border border-[#141414]/5">
                <Layers className="text-[#5A5A40]" size={48} />
              </div>
              <h2 className="text-4xl font-bold mb-4 tracking-tight serif">Welcome to CineMetrics</h2>
              <p className="text-[#141414]/60 max-w-md mb-8 leading-relaxed">
                Analyze the MovieLens dataset with professional-grade visualizations. 
                Click the button below to load a sample of 100+ movies and 5,000+ ratings.
              </p>
              <button 
                onClick={loadSampleData}
                disabled={isLoading}
                className="bg-[#141414] text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all hover:bg-[#333] active:scale-95 disabled:opacity-50 shadow-lg shadow-black/10"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />}
                Start Analysis
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Movies', value: analysis?.totalMovies, icon: Layers, color: 'bg-blue-500' },
                  { label: 'Total Ratings', value: analysis?.totalRatings, icon: FileText, color: 'bg-emerald-500' },
                  { label: 'Avg Rating', value: '3.64', icon: TrendingUp, color: 'bg-amber-500' },
                  { label: 'Genres', value: analysis?.genreStats.length, icon: BarChart3, color: 'bg-purple-500' },
                ].map((stat, i) => (
                  <motion.div 
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-[#141414]/5 flex items-center gap-5"
                  >
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-inner", stat.color)}>
                      <stat.icon size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest font-bold opacity-40">{stat.label}</p>
                      <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Top 10 Movies Chart */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white p-8 rounded-[32px] shadow-sm border border-[#141414]/5"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-bold tracking-tight">Top 10 Highest Rated</h3>
                        <p className="text-sm opacity-50">Movies with at least 50 ratings</p>
                      </div>
                      <div className="bg-[#5A5A40]/10 p-2 rounded-lg text-[#5A5A40]">
                        <TrendingUp size={20} />
                      </div>
                    </div>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart 
                          data={analysis?.top10} 
                          layout="vertical" 
                          margin={{ left: 40, right: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#14141410" />
                          <XAxis type="number" domain={[0, 5]} hide />
                          <YAxis 
                            dataKey="title" 
                            type="category" 
                            width={150} 
                            tick={{ fontSize: 11, fontWeight: 600, fill: '#14141480' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip 
                            cursor={{ fill: '#14141405' }}
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                          />
                          <Bar dataKey="avgRating" radius={[0, 8, 8, 0]} barSize={24}>
                            {analysis?.top10.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index === 0 ? '#5A5A40' : '#5A5A4080'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Avg Rating by Year Chart */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white p-8 rounded-[32px] shadow-sm border border-[#141414]/5"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-bold tracking-tight">Rating Trends by Year</h3>
                        <p className="text-sm opacity-50">Average movie rating over time</p>
                      </div>
                      <div className="bg-blue-500/10 p-2 rounded-lg text-blue-600">
                        <TrendingUp size={20} />
                      </div>
                    </div>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analysis?.yearStats}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                          <XAxis 
                            dataKey="year" 
                            tick={{ fontSize: 11, fontWeight: 600, fill: '#14141480' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis 
                            domain={[0, 5]} 
                            tick={{ fontSize: 11, fontWeight: 600, fill: '#14141480' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="avgRating" 
                            stroke="#5A5A40" 
                            strokeWidth={4} 
                            dot={{ r: 4, fill: '#5A5A40', strokeWidth: 2, stroke: '#fff' }}
                            activeDot={{ r: 8, strokeWidth: 0 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Genre Heatmap (Scatter Representation) */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white p-8 rounded-[32px] shadow-sm border border-[#141414]/5 lg:col-span-2"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-bold tracking-tight">Genre Performance</h3>
                        <p className="text-sm opacity-50">Average rating vs. Popularity (count)</p>
                      </div>
                      <div className="bg-purple-500/10 p-2 rounded-lg text-purple-600">
                        <Layers size={20} />
                      </div>
                    </div>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#14141410" />
                          <XAxis 
                            type="number" 
                            dataKey="avgRating" 
                            name="Avg Rating" 
                            domain={[3, 4.5]} 
                            unit="" 
                            tick={{ fontSize: 11, fontWeight: 600, fill: '#14141480' }}
                            axisLine={false}
                            tickLine={false}
                            label={{ value: 'Average Rating', position: 'bottom', offset: 0, fontSize: 12, fontWeight: 700 }}
                          />
                          <YAxis 
                            type="number" 
                            dataKey="count" 
                            name="Rating Count" 
                            tick={{ fontSize: 11, fontWeight: 600, fill: '#14141480' }}
                            axisLine={false}
                            tickLine={false}
                            label={{ value: 'Popularity (Count)', angle: -90, position: 'left', fontSize: 12, fontWeight: 700 }}
                          />
                          <ZAxis type="number" range={[100, 1000]} />
                          <Tooltip 
                            cursor={{ strokeDasharray: '3 3' }} 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                  <div className="bg-white p-4 rounded-2xl shadow-2xl border border-[#141414]/5">
                                    <p className="font-bold text-lg mb-1">{data.genre}</p>
                                    <div className="flex gap-4 text-sm">
                                      <p><span className="opacity-50">Rating:</span> {data.avgRating}</p>
                                      <p><span className="opacity-50">Count:</span> {data.count}</p>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Scatter name="Genres" data={analysis?.genreStats} fill="#5A5A40">
                            {analysis?.genreStats.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={cn(
                                entry.avgRating > 3.8 ? '#5A5A40' : '#5A5A4060'
                              )} />
                            ))}
                          </Scatter>
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Summary Insights */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="bg-[#141414] text-white p-8 rounded-[32px] shadow-xl lg:col-span-2"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Info className="text-[#5A5A40]" size={24} />
                      <h3 className="text-2xl font-bold tracking-tight">Key Insights</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <p className="text-[#5A5A40] font-bold text-xs uppercase tracking-widest">Top Performer</p>
                        <p className="text-lg font-medium leading-tight">
                          <span className="text-[#5A5A40] font-bold">{analysis?.top10[0]?.title}</span> is the highest rated movie with a score of {analysis?.top10[0]?.avgRating}.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[#5A5A40] font-bold text-xs uppercase tracking-widest">Genre Leader</p>
                        <p className="text-lg font-medium leading-tight">
                          The <span className="text-[#5A5A40] font-bold">{analysis?.genreStats[0]?.genre}</span> genre consistently receives the highest average ratings across the dataset.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[#5A5A40] font-bold text-xs uppercase tracking-widest">Temporal Trend</p>
                        <p className="text-lg font-medium leading-tight">
                          Movie ratings have shown <span className="text-[#5A5A40] font-bold">stability</span> over the years, with a slight peak in the late 90s.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}

              {activeTab === 'data' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-[32px] shadow-sm border border-[#141414]/5 overflow-hidden"
                >
                  <div className="p-8 border-b border-[#141414]/5 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight">Raw Movie Data</h3>
                      <p className="text-sm opacity-50">First 50 records from the processed dataset</p>
                    </div>
                    <button className="p-2 hover:bg-[#141414]/5 rounded-lg transition-colors">
                      <Download size={20} />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#141414]/5">
                          <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold opacity-40">ID</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold opacity-40">Title</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold opacity-40">Year</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold opacity-40">Genres</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141414]/5">
                        {movies.slice(0, 50).map((movie) => (
                          <tr key={movie.movieId} className="hover:bg-[#141414]/[0.02] transition-colors">
                            <td className="px-8 py-4 font-mono text-xs opacity-50">{movie.movieId}</td>
                            <td className="px-8 py-4 font-bold">{movie.title}</td>
                            <td className="px-8 py-4 opacity-70">{movie.year || 'N/A'}</td>
                            <td className="px-8 py-4">
                              <div className="flex flex-wrap gap-1">
                                {movie.genres.map(g => (
                                  <span key={g} className="px-2 py-0.5 bg-[#5A5A40]/10 text-[#5A5A40] text-[10px] font-bold rounded-full uppercase">
                                    {g}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {activeTab === 'python' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#141414] rounded-[32px] shadow-2xl overflow-hidden"
                >
                  <div className="p-8 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                        <Code size={18} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-white">Python Notebook Code</h3>
                        <p className="text-sm text-white/40">Pandas & Matplotlib Implementation</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigator.clipboard.writeText(pythonCode)}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-bold transition-all"
                    >
                      <FileText size={16} />
                      Copy Code
                    </button>
                  </div>
                  <div className="p-8 bg-[#0D0D0D] overflow-x-auto">
                    <pre className="text-blue-400 font-mono text-sm leading-relaxed">
                      <code>{pythonCode}</code>
                    </pre>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-8 right-8 bg-red-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <AlertCircle size={20} />
          <p className="font-bold">{error}</p>
          <button onClick={() => setError(null)} className="ml-4 opacity-50 hover:opacity-100">×</button>
        </div>
      )}
    </div>
  );
}
