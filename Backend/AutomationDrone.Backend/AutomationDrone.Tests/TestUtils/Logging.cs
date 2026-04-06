using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Xunit.Abstractions;

namespace AutomationDrone.Tests.TestUtils
{
    public class TestLogger
    {
        private readonly ITestOutputHelper _output;
        private readonly string _className;

        public TestLogger(ITestOutputHelper output, string className)
        {
            _output = output;
            _className = className;
        }

        public void LogTestStart(int testNumber, string testMethodName)
        {
            _output.WriteLine($"{_className}: [Test #{testNumber}] {testMethodName} started.");
        }

        public void LogMessage(string message)
        {
            _output.WriteLine($"{_className}: {message}");
        }

        public void LogTestEnd(int testNumber, string testMethodName)
        {
            _output.WriteLine($"{_className}: [Test #{testNumber}] {testMethodName} completed.");
        }
    }
}
