using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

// Printex Sales: opens the Printex Engineers shop in its own app window (no tabs, no address bar).
// It uses Microsoft Edge, which comes with Windows, or Chrome. The shop and the basket are remembered
// between runs in a profile of their own, so closing the app never loses a basket.
static class PrintexSales
{
    const string DefaultUrl = "https://printex-sales-system.vercel.app";

    static string Find(params string[] candidates)
    {
        foreach (string c in candidates)
        {
            string p = Environment.ExpandEnvironmentVariables(c);
            if (File.Exists(p)) return p;
        }
        return null;
    }

    [STAThread]
    static int Main(string[] args)
    {
        string url = DefaultUrl;
        if (args.Length > 0 && (args[0].StartsWith("https://") || args[0].StartsWith("http://localhost"))) url = args[0];

        string browser = Find(
            @"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe",
            @"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe",
            @"%LocalAppData%\Microsoft\Edge\Application\msedge.exe",
            @"%ProgramFiles%\Google\Chrome\Application\chrome.exe",
            @"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe",
            @"%LocalAppData%\Google\Chrome\Application\chrome.exe");

        try
        {
            if (browser == null)
            {
                // No Edge or Chrome found: open the shop in whatever browser is the default.
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                return 0;
            }
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PrintexSales");
            Directory.CreateDirectory(profile);
            string a = "--app=\"" + url + "\" --user-data-dir=\"" + profile + "\" --window-size=1280,860 --no-first-run --no-default-browser-check";
            Process.Start(new ProcessStartInfo(browser, a) { UseShellExecute = false });
            return 0;
        }
        catch (Exception e)
        {
            MessageBox.Show("Printex Sales could not open.\n\n" + e.Message + "\n\nYou can still open " + url + " in any browser.",
                "Printex Sales", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return 1;
        }
    }
}