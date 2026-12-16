import java.util.Scanner;

public class ISBN_Validator {
	
	public static void main(String[] args) {
		
		Scanner scanner = new Scanner(System.in); 
		
		int numbers = 0, sum = 0;
		
		System.out.print("Enter ISBN: ");
		String input = scanner.nextLine();
		
		if (input.trim().isEmpty()) {
			System.out.println("The input field is empty. Exiting program.");
			scanner.close();
			return;
		}
		
		String[] ISBN = input.trim().split("-");
		int[] digits = new int[13];
		
		for (int i = 0; i < ISBN.length-1; i++) {
			digits[i] = Integer.parseInt(ISBN[i]);
			
			if (i % 2 != 0) {
					sum += digits[i] * 3;
			} else {
					sum += digits[i];
			}
		}
		
		sum = (10 - (sum % 10)) % 10;
		
		System.out.println("\n\nChecking ISBN number...");
		
		if (sum == digits.length-1 && (digits[0] == 9) && (digits[1] == 7) && (digits[2] == 9 || digits[2] == 8)) {
			System.out.println("Valid ISBN number.");
		} else {
			System.out.println("Invalid ISBN number.");
		}
		
		scanner.close();
	}
}