
import React, { useState, useEffect, useCallback } from 'react';
import { EDUCATION_OFFICES, STORAGE_KEY } from './constants';
import { AcademicSchedule, LocalStorageData } from './types';
import { fetchSchoolInfo, fetchSchedule } from './services/neisService';

const App: React.FC = () => {
  const [officeCode, setOfficeCode] = useState<string>('B10');
  const [schoolName, setSchoolName] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 14).toISOString().split('T')[0]);
  const [results, setResults] = useState<AcademicSchedule[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load last search from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: LocalStorageData = JSON.parse(saved);
        setOfficeCode(parsed.officeCode);
        setSchoolName(parsed.schoolName);
        setStartDate(parsed.startDate);
        setEndDate(parsed.endDate);
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  // Save current search to LocalStorage
  const saveSearch = useCallback((data: LocalStorageData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, []);

  const handleSearch = async () => {
    if (!schoolName.trim()) {
      alert("학교명을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const school = await fetchSchoolInfo(officeCode, schoolName);
      if (!school) {
        setError("해당 학교를 찾을 수 없습니다. 교육청과 학교명을 다시 확인해주세요.");
        setIsLoading(false);
        return;
      }

      const schedule = await fetchSchedule(officeCode, school.SD_SCHUL_CODE, startDate, endDate);
      
      if (schedule.length === 0) {
        setError("해당 기간의 학사일정이 없습니다.");
      } else {
        setResults(schedule);
        // Persist the successful search
        saveSearch({
          officeCode,
          schoolName,
          startDate,
          endDate
        });
      }
    } catch (err) {
      setError("조회 도중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  // Format date YYYYMMDD to YYYY-MM-DD
  const formatDate = (dateStr: string) => {
    if (dateStr.length !== 8) return dateStr;
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            📅 학사력 조회 프로그램
          </h1>
          <p className="text-gray-600 text-sm">NEIS 공개 API를 활용한 학사일정 조회</p>
        </div>

        {/* Control Panel Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
            <h2 className="text-xl font-semibold text-gray-800">조회 조건</h2>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 교육청 선택 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-building mr-2 text-blue-500"></i>교육청
                </label>
                <select 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white text-gray-800 shadow-sm hover:border-gray-400"
                  value={officeCode}
                  onChange={(e) => setOfficeCode(e.target.value)}
                >
                  {EDUCATION_OFFICES.map(office => (
                    <option key={office.code} value={office.code}>{office.name}</option>
                  ))}
                </select>
              </div>

              {/* 학교명 입력 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-school mr-2 text-purple-500"></i>학교명
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white text-gray-800 shadow-sm hover:border-gray-400 placeholder-gray-400"
                  placeholder="예: 한국중학교"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            {/* 날짜 선택 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-calendar-alt mr-2 text-green-500"></i>시작일
                </label>
                <input 
                  type="date" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white text-gray-800 shadow-sm hover:border-gray-400"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="fas fa-calendar-check mr-2 text-orange-500"></i>종료일
                </label>
                <input 
                  type="date" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white text-gray-800 shadow-sm hover:border-gray-400"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            {/* 조회 버튼 */}
            <button 
              className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              onClick={handleSearch}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  <span>조회 중...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-search mr-2"></i>
                  <span>학사일정 조회</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 m-4 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-exclamation-circle text-red-500 mr-3"></i>
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold w-1/4">학사일자</th>
                  <th className="px-6 py-4 text-left font-semibold w-3/4">행사명</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.length > 0 ? (
                  results.map((item, idx) => (
                    <tr 
                      key={`${item.AA_YMD}-${idx}`} 
                      className="hover:bg-blue-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 font-medium text-gray-800 w-1/4">
                        <i className="fas fa-calendar-day mr-2 text-blue-500"></i>
                        {formatDate(item.AA_YMD)}
                      </td>
                      <td className="px-6 py-4 text-gray-700 w-3/4">{item.EVENT_NM}</td>
                    </tr>
                  ))
                ) : (
                  !isLoading && !error && (
                    <tr>
                      <td colSpan={2} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-400">
                          <i className="fas fa-inbox text-5xl mb-4"></i>
                          <p className="text-lg font-medium">조회된 학사일정이 없습니다</p>
                          <p className="text-sm mt-2">위 조건을 입력하고 조회 버튼을 눌러주세요</p>
                        </div>
                      </td>
                    </tr>
                  )
                )}
                {isLoading && (
                  <tr>
                    <td colSpan={2} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <i className="fas fa-spinner fa-spin text-4xl text-blue-500 mb-4"></i>
                        <p className="text-gray-600 font-medium">데이터를 불러오는 중입니다...</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-xs text-gray-500">
          <p className="flex items-center justify-center gap-2">
            <i className="fas fa-database"></i>
            Data provided by NEIS Open Portal (Public API)
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
