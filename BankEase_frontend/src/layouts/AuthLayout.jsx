const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8F7F2] text-[#16382D]">
      {/* Left Section */}
      <div className="w-full md:w-[35%] bg-[#064E3B] flex flex-col justify-center items-center text-white p-10 md:p-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">BankEase</h1>

        <p className="text-lg md:text-xl text-[#D1FAE5] text-center max-w-md">
          Secure, Simple and Smart Banking for Everyone.
        </p>
      </div>

      {/* Right Section */}
      <div className="w-full md:w-[65%] bg-[#F8F7F2] flex justify-center items-center p-6 md:p-10">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8 md:p-10 border border-emerald-100">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
