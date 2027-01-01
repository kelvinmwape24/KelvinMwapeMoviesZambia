package zm.kelvinmwape.backend.api;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/movies")
@CrossOrigin(origins = "http://localhost:3000")
public class MovieController {

  public record Movie(Long id, String title, String genre, int year, String description) {}

  @GetMapping
  public List<Movie> list() {
    return List.of(
      new Movie(1L, "Kabwe Nights", "Drama", 2025, "A young taxi driver in Kabwe chases a dream bigger than his town."),
      new Movie(2L, "Copperbelt Love", "Romance", 2024, "Two families, one mine town, and a love that refuses to quit."),
      new Movie(3L, "Lusaka Hustle", "Comedy", 2025, "Three friends, one broken van, and a business idea that goes wrong fast."),
      new Movie(4L, "The River Queen", "Drama", 2023, "A fisherwoman on the Zambezi fights to save her village."),
      new Movie(5L, "Mukuba Boys", "Action", 2024, "Street football, brotherhood, and one last tournament."),
      new Movie(6L, "Mama's Kitchen", "Family", 2025, "Recipes, secrets, and a family restaurant on the edge.")
    );
  }
}
