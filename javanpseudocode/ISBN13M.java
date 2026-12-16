import java.util.Scanner;

public class ISBN13M {
    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        System.out.print("Enter ISBN number: ");
        String ISBN = sc.nextLine();

        int sum = 0;

        if (ISBN.length() == 13) {

            for (int i = 0; i < 12; i++) {
                int digit = ISBN.charAt(i) - '0';

                if (digit < 0 || digit > 9) {
                    sum = -1;
                    break;
                }

                if (i % 2 == 0) {
                    sum += digit;
                } else {
                    sum += digit * 3;
                }
            }

            if (sum != -1 &&
                ISBN.substring(0, 3).matches("978|979")) {

                int checkDigit = (10 - (sum % 10)) % 10;

                if (checkDigit == ISBN.charAt(12) - '0') {
                    System.out.println("Valid ISBN");
                } else {
                    System.out.println("Invalid ISBN");
                }

            } else {
                System.out.println("Invalid ISBN");
            }

        } else {
            System.out.println("Invalid ISBN");
        }

        sc.close();
    }
}
