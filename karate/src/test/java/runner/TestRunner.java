package runner;

import com.intuit.karate.junit5.Karate;

public class TestRunner {

    // Run all features
    @Karate.Test
    Karate testAll() {
        return Karate.run("classpath:features")
                .outputCucumberJson(true);  // For CI reporting
    }

    // Run only user-related features
    @Karate.Test
    Karate testUsers() {
        return Karate.run("classpath:features/users.feature");
    }

    // Run only user-related features
    @Karate.Test
    Karate testAuth() {
        return Karate.run("classpath:features/auth.feature");
    }

    // Run by tag
    @Karate.Test
    Karate testSmoke() {
        return Karate.run("classpath:features")
                .tags("@smoke");
    }
}
