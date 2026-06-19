/*import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class seleniumtest {

    private WebDriver driver;
    private final String BASE_URL = "http://localhost:3000"; // Replace with your process.env.PORT

    @BeforeEach
    public void setUp() {
        // Initializes your WebDriver setup
        driver = new ChromeDriver();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
        driver.manage().window().maximize();
    }

    @Test
    public void testStudentRegistrationAndLogin() {
        // 1. Navigate to Registration page
        driver.get(BASE_URL);

        // 2. Find fields and fill out registration (matching your server.js parameters)
        driver.findElement(By.id("loginEmail")).sendKeys("abelnyaosi325@gmail.com");
        driver.findElement(By.id("loginPassword")).sendKeys("12345678");


        // Click Submit
        driver.findElement(By.xpath("//button[@onclick=('loginStudent()')]")).click();

        // 3. Navigate to Login Page and verify authentication works
    //    driver.get(BASE_URL + "/dashboard.html");
        driver.findElement(By.id("welcomeMessage"));
        driver.findElement(By.xpath("//button[@onclick='logout()']")).click();

        // 4. Assert that we successfully redirected to dashboard or see a welcome message
        WebElement welcomeMessage = driver.findElement(By.id("welcomeMessage"));
        assertTrue(welcomeMessage.getText().contains("John Doe"));
    }

    @AfterEach
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}*/

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class seleniumtest {

    private WebDriver driver;
    private final String BASE_URL = "http://localhost:3000";

    @BeforeEach
    public void setUp() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
    }

    @Test
    public void testStudentRegistrationAndLogin() {
        // 1. Navigate to the Login/Main page
        driver.get(BASE_URL);

        // 2. Input credentials (Make sure this user exists in your MongoDB!)
        driver.findElement(By.id("loginEmail")).sendKeys("abelnyaosi325@gmail.com");
        driver.findElement(By.id("loginPassword")).sendKeys("12345678");

        // 3. Click Submit using clean XPath syntax
        driver.findElement(By.xpath("//button[@onclick='loginStudent()']")).click();

        // 4. Create an explicit wait tool (up to 5 seconds)
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(5));

        try {
            // Wait for your frontend to finish the fetch request, save the token,
            // and naturally redirect the browser to dashboard.html
            wait.until(ExpectedConditions.urlContains("/dashboard.html"));

            // Wait until the welcome message is fully visible on screen
            WebElement welcomeMessage = wait.until(
                    ExpectedConditions.visibilityOfElementLocated(By.id("welcomeMessage"))
            );

            // Verify that the welcome message displays the user info
            // (Note: ensure your assertion matches the user name in your DB)
            System.out.println("Dashboard loaded! Message text: " + welcomeMessage.getText());
            assertTrue(welcomeMessage.getText().contains("Welcome"));

            // 5. Perform Logout to finish the workflow cleanly
            driver.findElement(By.xpath("//button[@onclick='logout()']")).click();

        } catch (org.openqa.selenium.UnhandledAlertException e) {
            // Captures the alert if the credentials failed on the backend
            org.openqa.selenium.Alert alert = driver.switchTo().alert();
            String alertText = alert.getText();
            alert.accept();
            org.junit.jupiter.api.Assertions.fail("Backend rejected login. Alert text: " + alertText);
        }
    }

    @AfterEach
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}